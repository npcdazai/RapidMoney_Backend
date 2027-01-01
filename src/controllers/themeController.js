const axios = require('axios');
const { Op } = require('sequelize');
const { Theme, sequelize } = require('../../models');
const response = require('../utils/response');
const messages = require('../utils/messages');
const { isSiteTheme, cleanAssets } = require('../utils/siteThemes');

const toSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Leaves the theme itself alone: Sequelize skips writing a value it believes is
// unchanged, so clearing an already active theme here would switch it off.
const deactivateOthers = (id, transaction) =>
  Theme.update({ isActive: false }, { where: { id: { [Op.ne]: id } }, transaction });

const revalidateLayout = async () => {
  const frontendUrl = process.env.FRONTEND_SITE_URL;
  const cacheSecret = process.env.CACHE_REVALIDATE_SECRET;
  if (!frontendUrl || !cacheSecret) return;

  try {
    await axios.post(
      `${frontendUrl}/api/revalidate`,
      { secret: cacheSecret, path: '/', type: 'layout' },
      { headers: { 'Content-Type': 'application/json' }, timeout: 5000 }
    );
  } catch (err) {
    console.error('Theme cache revalidation failed:', err.message);
  }
};

exports.publicGetActiveTheme = async (req, res) => {
  try {
    let theme = await Theme.findOne({ where: { isActive: true } });
    if (!theme) {
      theme = await Theme.findOne({ where: { isDefault: true } });
    }
    return res
      .status(200)
      .json(response.success(theme || null, 'Active theme fetched successfully', 200));
  } catch (err) {
    return res
      .status(500)
      .json(response.error(messages[err.message] || err.message, 500));
  }
};

exports.listThemes = async (req, res) => {
  try {
    const themes = await Theme.findAll({
      order: [
        ['isActive', 'DESC'],
        ['updatedAt', 'DESC'],
      ],
    });
    return res
      .status(200)
      .json(response.success(themes, 'Themes fetched successfully', 200));
  } catch (err) {
    return res
      .status(400)
      .json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getThemeById = async (req, res) => {
  try {
    const theme = await Theme.findByPk(req.params.id);
    if (!theme) {
      return res.status(404).json(response.error('Theme not found', 404));
    }
    return res
      .status(200)
      .json(response.success(theme, 'Theme fetched successfully', 200));
  } catch (err) {
    return res
      .status(400)
      .json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.createTheme = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const {
      name,
      slug,
      description,
      colors,
      tokens,
      assets,
      theme_name: themeName = 'default',
      decorate_page: decoratePage = true,
      isActive = false,
    } = req.body;
    if (!name || !colors || typeof colors !== 'object') {
      await transaction.rollback();
      return res
        .status(400)
        .json(response.error('Theme name and colors are required', 400));
    }

    if (!isSiteTheme(themeName)) {
      await transaction.rollback();
      return res.status(400).json(response.error('Unknown theme_name', 400));
    }

    const finalSlug = slug ? toSlug(slug) : toSlug(name);
    if (!finalSlug) {
      await transaction.rollback();
      return res.status(400).json(response.error('Invalid theme name/slug', 400));
    }

    if (isActive) {
      await Theme.update({ isActive: false }, { where: {}, transaction });
    }

    const theme = await Theme.create(
      {
        name: name.trim(),
        slug: finalSlug,
        description: description || null,
        theme_name: themeName,
        assets: cleanAssets(themeName, assets),
        decorate_page: Boolean(decoratePage),
        colors,
        tokens: tokens || null,
        isActive: Boolean(isActive),
        isDefault: false,
        createdBy: req.user?.id || null,
        updatedBy: req.user?.id || null,
      },
      { transaction }
    );

    await transaction.commit();
    if (theme.isActive) {
      await revalidateLayout();
    }

    return res
      .status(201)
      .json(response.success(theme, 'Theme created successfully', 201));
  } catch (err) {
    await transaction.rollback();
    return res
      .status(400)
      .json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updateTheme = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { name, slug, description, colors, tokens, assets, isActive } = req.body;
    const decoratePage = req.body.decorate_page;

    const theme = await Theme.findByPk(id, { transaction });
    if (!theme) {
      await transaction.rollback();
      return res.status(404).json(response.error('Theme not found', 404));
    }

    const themeName = req.body.theme_name ?? theme.theme_name;
    if (!isSiteTheme(themeName)) {
      await transaction.rollback();
      return res.status(400).json(response.error('Unknown theme_name', 400));
    }

    if (isActive === true) {
      await deactivateOthers(theme.id, transaction);
    }

    await theme.update(
      {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(slug !== undefined ? { slug: toSlug(slug) } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(colors !== undefined ? { colors } : {}),
        ...(tokens !== undefined ? { tokens } : {}),
        theme_name: themeName,
        assets: cleanAssets(themeName, assets ?? theme.assets),
        ...(decoratePage !== undefined ? { decorate_page: Boolean(decoratePage) } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        updatedBy: req.user?.id || null,
      },
      { transaction }
    );

    await transaction.commit();
    await revalidateLayout();

    return res
      .status(200)
      .json(response.success(theme, 'Theme updated successfully', 200));
  } catch (err) {
    await transaction.rollback();
    return res
      .status(400)
      .json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.activateTheme = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;
    const theme = await Theme.findByPk(id, { transaction });
    if (!theme) {
      await transaction.rollback();
      return res.status(404).json(response.error('Theme not found', 404));
    }

    await deactivateOthers(theme.id, transaction);
    await theme.update(
      { isActive: true, updatedBy: req.user?.id || null },
      { transaction }
    );

    await transaction.commit();
    await revalidateLayout();

    return res
      .status(200)
      .json(response.success(theme, 'Theme activated successfully', 200));
  } catch (err) {
    await transaction.rollback();
    return res
      .status(400)
      .json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.deleteTheme = async (req, res) => {
  try {
    const theme = await Theme.findByPk(req.params.id);
    if (!theme) {
      return res.status(404).json(response.error('Theme not found', 404));
    }
    if (theme.isActive) {
      return res
        .status(400)
        .json(response.error('Cannot delete the currently active theme', 400));
    }
    if (theme.isDefault) {
      return res
        .status(400)
        .json(response.error('Cannot delete the default theme', 400));
    }

    await theme.destroy();
    return res
      .status(200)
      .json(response.success(null, 'Theme deleted successfully', 200));
  } catch (err) {
    return res
      .status(400)
      .json(response.error(messages[err.message] || err.message, 400));
  }
};
