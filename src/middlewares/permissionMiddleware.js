const { User, Role, Permission } = require('../../models');
const messages = require('../utils/messages');

const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;
      
      // Get user with roles and permissions
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: 'roles',
            include: [
              {
                model: Permission,
                as: 'permissions',
                where: { status: 'Active' },
                required: false
              }
            ],
            where: { status: 'Active' },
            required: false
          }
        ]
      });

      if (!user) {
        return res.status(404).json({ message: messages.USER_NOT_FOUND });
      }

      // Check if user has any roles
      if (!user.roles || user.roles.length === 0) {
        return res.status(403).json({ message: messages.UNAUTHORIZED });
      }

      // Check if user has the required permission through any of their roles
      const hasPermission = user.roles.some(role => 
        role.permissions && role.permissions.some(permission => 
          permission.slug === requiredPermission && permission.status === 'Active'
        )
      );

      if (!hasPermission) {
        return res.status(403).json({ message: messages.UNAUTHORIZED });
      }

      // Debug logging before setting req.user
      console.log('Permission middleware - user object fetched:', {
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        rolesCount: user.roles ? user.roles.length : 0,
        permissionsCount: user.roles ? user.roles.flatMap(role => role.permissions || []).length : 0
      });

      // Set the full user object with roles and permissions back to req.user
      req.user = {
        ...req.user, // Keep the original payload (userId, email)
        id: user.id, // Add the actual user ID
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
        permissions: user.roles.flatMap(role => role.permissions || [])
      };

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ message: messages.SERVER_ERROR });
    }
  };
};

// Helper function to check multiple permissions (OR logic)
const checkAnyPermission = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;
      
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: 'roles',
            include: [
              {
                model: Permission,
                as: 'permissions',
                where: { status: 'Active' },
                required: false
              }
            ],
            where: { status: 'Active' },
            required: false
          }
        ]
      });

      if (!user) {
        return res.status(404).json({ message: messages.USER_NOT_FOUND });
      }

      if (!user.roles || user.roles.length === 0) {
        return res.status(403).json({ message: messages.UNAUTHORIZED });
      }

      // Check if user has any of the required permissions
      const hasAnyPermission = user.roles.some(role => 
        role.permissions && role.permissions.some(permission => 
          requiredPermissions.includes(permission.slug) && permission.status === 'Active'
        )
      );

      if (!hasAnyPermission) {
        return res.status(403).json({ message: messages.UNAUTHORIZED });
      }

      // Set the full user object with roles and permissions back to req.user
      req.user = {
        ...req.user, // Keep the original payload (userId, email)
        id: user.id, // Add the actual user ID
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
        permissions: user.roles.flatMap(role => role.permissions || [])
      };

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ message: messages.SERVER_ERROR });
    }
  };
};

// Helper function to check all permissions (AND logic)
const checkAllPermissions = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;
      
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: 'roles',
            include: [
              {
                model: Permission,
                as: 'permissions',
                where: { status: 'Active' },
                required: false
              }
            ],
            where: { status: 'Active' },
            required: false
          }
        ]
      });

      if (!user) {
        return res.status(404).json({ message: messages.USER_NOT_FOUND });
      }

      if (!user.roles || user.roles.length === 0) {
        return res.status(403).json({ message: messages.UNAUTHORIZED });
      }

      // Get all user permissions
      const userPermissions = new Set();
      user.roles.forEach(role => {
        if (role.permissions) {
          role.permissions.forEach(permission => {
            if (permission.status === 'Active') {
              userPermissions.add(permission.slug);
            }
          });
        }
      });

      // Check if user has all required permissions
      const hasAllPermissions = requiredPermissions.every(permission => 
        userPermissions.has(permission)
      );

      if (!hasAllPermissions) {
        return res.status(403).json({ message: messages.UNAUTHORIZED });
      }

      // Set the full user object with roles and permissions back to req.user
      req.user = {
        ...req.user, // Keep the original payload (userId, email)
        id: user.id, // Add the actual user ID
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
        permissions: user.roles.flatMap(role => role.permissions || [])
      };

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ message: messages.SERVER_ERROR });
    }
  };
};

const requireAdminRole = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'roles',
          where: { status: 'Active' },
          required: false
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: messages.USER_NOT_FOUND });
    }

    const isAdmin = (user.roles || []).some((role) =>
      ['Super Admin', 'Admin', 'Full Admin Access'].includes(role.name)
    );

    if (!isAdmin) {
      return res.status(403).json({ message: messages.UNAUTHORIZED });
    }

    next();
  } catch (error) {
    console.error('Admin role check error:', error);
    return res.status(500).json({ message: messages.SERVER_ERROR });
  }
};

module.exports = {
  checkPermission,
  checkAnyPermission,
  checkAllPermissions,
  requireAdminRole
}; 