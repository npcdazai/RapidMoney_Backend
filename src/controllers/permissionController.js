const { Permission } = require('../../models');
const { Op } = require('sequelize');
const response = require('../utils/response');
const messages = require('../utils/messages');

exports.listPermissions = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', module: moduleFilter } = req.query;
    
    const whereClause = {};
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { slug: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    if (moduleFilter) {
      whereClause.module = moduleFilter;
    }

    // Handle limit: -1 to get all records
    const parsedLimit = parseInt(limit);
    const queryOptions = {
      where: whereClause,
      order: [['module', 'ASC'], ['name', 'ASC']]
    };

    if (parsedLimit > 0) {
      const offset = (page - 1) * parsedLimit;
      queryOptions.limit = parsedLimit;
      queryOptions.offset = offset;
    }

    const { count, rows: permissions } = await Permission.findAndCountAll(queryOptions);

    // If limit is -1, return all data without pagination
    if (parsedLimit === -1) {
      return res.status(200).json(response.success({
        data: permissions
      }, messages.PERMISSIONS_FETCHED || 'Permissions fetched successfully', 200));
    }

    const totalPages = Math.ceil(count / parsedLimit);

    res.status(200).json(response.success({
      data: permissions,
      pagination: {
        total: count,
        currentPage: parseInt(page),
        totalPages,
        limit: parsedLimit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }, messages.PERMISSIONS_FETCHED || 'Permissions fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getPermissionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const permission = await Permission.findByPk(id);
    if (!permission) {
      return res.status(404).json(response.error(messages.PERMISSION_NOT_FOUND || 'Permission not found', 404));
    }

    res.status(200).json(response.success(permission, messages.PERMISSION_FETCHED || 'Permission fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.createPermission = async (req, res) => {
  try {
    const { name, slug, module, action, description } = req.body;
    
    if (!name || !slug || !module || !action) {
      return res.status(400).json(response.error(messages.PERMISSION_REQUIRED_FIELDS || 'Name, slug, module, and action are required', 400));
    }

    // Check if permission slug already exists
    const existingPermission = await Permission.findOne({ where: { slug } });
    if (existingPermission) {
      return res.status(400).json(response.error(messages.PERMISSION_SLUG_EXISTS || 'Permission slug already exists', 400));
    }

    const permission = await Permission.create({
      name,
      slug,
      module,
      action,
      description
    });

    res.status(201).json(response.success(permission, messages.PERMISSION_CREATED || 'Permission created successfully', 201));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updatePermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, module, action, description, status } = req.body;
    
    const permission = await Permission.findByPk(id);
    if (!permission) {
      return res.status(404).json(response.error(messages.PERMISSION_NOT_FOUND || 'Permission not found', 404));
    }

    // Check if new slug already exists (if slug is being changed)
    if (slug && slug !== permission.slug) {
      const existingPermission = await Permission.findOne({ where: { slug, id: { [Op.ne]: id } } });
      if (existingPermission) {
        return res.status(400).json(response.error(messages.PERMISSION_SLUG_EXISTS || 'Permission slug already exists', 400));
      }
    }

    // Update permission fields
    if (name !== undefined) permission.name = name;
    if (slug !== undefined) permission.slug = slug;
    if (module !== undefined) permission.module = module;
    if (action !== undefined) permission.action = action;
    if (description !== undefined) permission.description = description;
    if (status !== undefined) permission.status = status;
    
    await permission.save();

    res.status(200).json(response.success(permission, messages.PERMISSION_UPDATED || 'Permission updated successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.deletePermission = async (req, res) => {
  try {
    const { id } = req.params;
    
    const permission = await Permission.findByPk(id);
    if (!permission) {
      return res.status(404).json(response.error(messages.PERMISSION_NOT_FOUND || 'Permission not found', 404));
    }

    await permission.destroy();
    res.status(200).json(response.success(null, messages.PERMISSION_DELETED || 'Permission deleted successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getPermissionsByModule = async (req, res) => {
  try {
    const { module } = req.params;
    
    const permissions = await Permission.findAll({
      where: { module, status: 'Active' },
      order: [['name', 'ASC']]
    });

    res.status(200).json(response.success(permissions, messages.PERMISSIONS_FETCHED || 'Permissions fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getAvailableModules = async (req, res) => {
  try {
    const modules = await Permission.findAll({
      attributes: [[Permission.sequelize.fn('DISTINCT', Permission.sequelize.col('module')), 'module']],
      where: { status: 'Active' },
      order: [['module', 'ASC']]
    });

    const moduleList = modules.map(m => m.getDataValue('module'));
    
    res.status(200).json(response.success(moduleList, messages.MODULES_FETCHED || 'Available modules fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
}; 