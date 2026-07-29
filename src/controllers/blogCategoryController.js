const { BlogCategory } = require('../../models');
const { Op } = require('sequelize');
const response = require('../utils/response');
const messages = require('../utils/messages');

exports.createCategory = async (req, res) => {
  try {
    const { name, slug, seo } = req.body;
    if (!name || !slug) {
      return res.status(400).json(response.error(messages.CATEGORY_REQUIRED_FIELDS || 'name and slug are required', 400));
    }
    // Unique slug validation
    const existing = await BlogCategory.findOne({ where: { slug } });
    if (existing) {
      return res.status(400).json(response.error(messages.SLUG_MUST_BE_UNIQUE || 'Slug must be unique', 400));
    }
    const category = await BlogCategory.create({ name, slug, seo });
    res.status(201).json(response.success(category, messages.CATEGORY_CREATED || 'Category created successfully', 201));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, seo } = req.body;
    const category = await BlogCategory.findByPk(id);
    if (!category) {
      return res.status(404).json(response.error(messages.CATEGORY_NOT_FOUND || 'Category not found', 404));
    }
    // Unique slug validation if slug is changed
    if (slug && slug !== category.slug) {
      const existing = await BlogCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
      if (existing) {
        return res.status(400).json(response.error(messages.SLUG_MUST_BE_UNIQUE || 'Slug must be unique', 400));
      }
    }
    if (name !== undefined) category.name = name;
    if (slug !== undefined) category.slug = slug;
    if (seo !== undefined) category.seo = seo;
    await category.save();
    res.status(200).json(response.success(category, messages.CATEGORY_UPDATED || 'Category updated successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.listCategories = async (req, res) => {
  try {
    const categories = await BlogCategory.findAll({
      attributes: ['id', 'name', 'slug', 'seo', 'createdAt', 'updatedAt'],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(response.success(categories, messages.CATEGORIES_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await BlogCategory.findByPk(id);
    if (!category) {
      return res.status(404).json(response.error(messages.CATEGORY_NOT_FOUND, 404));
    }
    res.status(200).json(response.success(category, messages.CATEGORY_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await BlogCategory.findByPk(id);
    if (!category) {
      return res.status(404).json(response.error(messages.CATEGORY_NOT_FOUND, 404));
    }
    // Check if any blogs are assigned to this category
    const { Blog } = require('../../models');
    const blogs = await Blog.findAll({ where: { categoryId: id }, attributes: ['id'] });
    if (blogs.length > 0) {
      const blogIds = blogs.map(b => b.id);
      return res.status(400).json(response.error(messages.CATEGORY_IN_USE, 400, blogIds));
    }
    
    // Store category name for activity logging
    const categoryName = category.name;
    
    await category.destroy();
    
    // Return the deleted category name so middleware can capture it
    res.status(200).json(response.success({ deletedCategory: { id, name: categoryName } }, messages.CATEGORY_DELETED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.publicListCategories = async (req, res) => {
  try {
    const { search = '' } = req.query;
    const { Op } = require('sequelize');
    const where = search ? {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { slug: { [Op.iLike]: `%${search}%` } }
      ]
    } : {};
    const categories = await BlogCategory.findAll({
      where,
      attributes: ['id', 'name', 'slug', 'seo', 'createdAt', 'updatedAt'],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(response.success(categories, messages.CATEGORIES_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
}; 