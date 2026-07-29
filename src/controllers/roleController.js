const { Role, Permission, User } = require('../../models');
const { Op } = require('sequelize');
const response = require('../utils/response');
const messages = require('../utils/messages');
const ActivityLogService = require('../services/activityLogService');
const { getClientIP } = require('../utils/response');

exports.createRole = async (req, res) => {
  try {
    const { name, description, permissions = [] } = req.body;
    
    if (!name) {
      return res.status(400).json(response.error(messages.ROLE_NAME_REQUIRED || 'Role name is required', 400));
    }

    // Check if role name already exists
    const existingRole = await Role.findOne({ where: { name } });
    if (existingRole) {
      return res.status(400).json(response.error(messages.ROLE_NAME_EXISTS || 'Role name already exists', 400));
    }

    const role = await Role.create({ name, description });
    
    // Assign permissions if provided
    if (permissions.length > 0) {
      const permissionRecords = await Permission.findAll({
        where: { id: { [Op.in]: permissions }, status: 'Active' }
      });
      await role.setPermissions(permissionRecords);
    }

    // Get role with permissions
    const roleWithPermissions = await Role.findByPk(role.id, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          attributes: ['id', 'name', 'slug', 'module', 'action']
        }
      ]
    });

    // Activity logging is now handled by middleware

    res.status(201).json(response.success(roleWithPermissions, messages.ROLE_CREATED || 'Role created successfully', 201));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissions, status } = req.body;
    
    const role = await Role.findByPk(id);
    if (!role) {
      return res.status(404).json(response.error(messages.ROLE_NOT_FOUND || 'Role not found', 404));
    }

    // Prevent updating system roles
    // if (role.isSystem) {
    //   return res.status(400).json(response.error(messages.SYSTEM_ROLE_UPDATE_DENIED || 'System roles cannot be updated', 400));
    // }

    // Check if new name already exists (if name is being changed)
    if (name && name !== role.name) {
      const existingRole = await Role.findOne({ where: { name, id: { [Op.ne]: id } } });
      if (existingRole) {
        return res.status(400).json(response.error(messages.ROLE_NAME_EXISTS || 'Role name already exists', 400));
      }
    }

    // Update role fields
    if (name !== undefined) role.name = name;
    if (description !== undefined) role.description = description;
    if (status !== undefined) role.status = status;
    
    await role.save();

    // Update permissions if provided
    if (permissions !== undefined) {
      const permissionRecords = await Permission.findAll({
        where: { id: { [Op.in]: permissions }, status: 'Active' }
      });
      await role.setPermissions(permissionRecords);
    }

    // Get updated role with permissions
    const updatedRole = await Role.findByPk(id, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          attributes: ['id', 'name', 'slug', 'module', 'action']
        }
      ]
    });

    // Activity logging is now handled by middleware

    res.status(200).json(response.success(updatedRole, messages.ROLE_UPDATED || 'Role updated successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.listRoles = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    const whereClause = search ? {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ]
    } : {};

    // Get total count separately to avoid inflated count due to joins
    const totalCount = await Role.count({
      where: whereClause
    });

    // Handle limit: -1 to get all records
    const parsedLimit = parseInt(limit);
    const queryOptions = {
      where: whereClause,
      include: [
        {
          model: Permission,
          as: 'permissions',
          attributes: ['id', 'name', 'slug', 'module', 'action'],
          through: { attributes: [] }
        }
      ],
      order: [['createdAt', 'DESC']]
    };

    if (parsedLimit > 0) {
      const offset = (page - 1) * parsedLimit;
      queryOptions.limit = parsedLimit;
      queryOptions.offset = offset;
    }

    // Get roles with permissions
    const roles = await Role.findAll(queryOptions);

    // If limit is -1, return all data without pagination
    if (parsedLimit === -1) {
      return res.status(200).json(response.success({
        data: roles
      }, messages.ROLES_FETCHED || 'Roles fetched successfully', 200));
    }

    const totalPages = Math.ceil(totalCount / parsedLimit);

    res.status(200).json(response.success({
      data: roles,
      pagination: {
        total: totalCount,
        currentPage: parseInt(page),
        totalPages,
        limit: parsedLimit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }, messages.ROLES_FETCHED || 'Roles fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const role = await Role.findByPk(id, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          attributes: ['id', 'name', 'slug', 'module', 'action'],
          through: { attributes: [] }
        }
      ]
    });

    if (!role) {
      return res.status(404).json(response.error(messages.ROLE_NOT_FOUND || 'Role not found', 404));
    }

    res.status(200).json(response.success(role, messages.ROLE_FETCHED || 'Role fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    
    const role = await Role.findByPk(id);
    if (!role) {
      return res.status(404).json(response.error(messages.ROLE_NOT_FOUND || 'Role not found', 404));
    }

    // Prevent deleting system roles
    // if (role.isSystem) {
    //   return res.status(400).json(response.error(messages.SYSTEM_ROLE_DELETE_DENIED || 'System roles cannot be deleted', 400));
    // }

    // Check if role is assigned to any users
    const usersWithRole = await User.count({
      include: [
        {
          model: Role,
          as: 'roles',
          where: { id }
        }
      ]
    });

    if (usersWithRole > 0) {
      return res.status(400).json(response.error(messages.ROLE_IN_USE || 'Cannot delete role as it is assigned to users', 400));
    }

    // Store role name for activity logging
    const roleName = role.name;
    
    await role.destroy();
    
    // Return the deleted role name so middleware can capture it
    res.status(200).json(response.success({ deletedRole: { id, name: roleName } }, messages.ROLE_DELETED || 'Role deleted successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.assignRoleToUser = async (req, res) => {
  try {
    const { userId, roleIds } = req.body;
    
    if (!userId || !roleIds || !Array.isArray(roleIds)) {
      return res.status(400).json(response.error(messages.INVALID_REQUEST || 'User ID and role IDs are required', 400));
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json(response.error(messages.USER_NOT_FOUND, 404));
    }

    const roles = await Role.findAll({ where: { id: { [Op.in]: roleIds } } });
    if (roles.length !== roleIds.length) {
      return res.status(400).json(response.error(messages.INVALID_ROLE_IDS || 'Some role IDs are invalid', 400));
    }

    await user.setRoles(roles);
    
    res.status(200).json(response.success(null, messages.ROLES_ASSIGNED || 'Roles assigned to user successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getUserRoles = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'roles',
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['id', 'name', 'slug', 'module', 'action']
            }
          ]
        }
      ]
    });

    if (!user) {
      return res.status(404).json(response.error(messages.USER_NOT_FOUND, 404));
    }

    res.status(200).json(response.success(user.roles, messages.USER_ROLES_FETCHED || 'User roles fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
}; 