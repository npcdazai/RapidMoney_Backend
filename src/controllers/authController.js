const authService = require('../services/authService');
const messages = require('../utils/messages');
const response = require('../utils/response');
const { Op } = require('sequelize');
// Remove ActivityLogService import since middleware handles logging now
// const ActivityLogService = require('../services/activityLogService');
const { getClientIP } = require('../utils/response');

exports.createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, profileImg, roleIds } = req.body;
    const result = await authService.createUser({ firstName, lastName, email, profileImg, roleIds });
    
    // Ensure user data is present for activity logging
    if (!result.user) {
      console.error('❌ createUser: No user data returned from service');
      return res.status(500).json(response.error('Failed to create user - no user data returned', 500));
    }
    
    // Activity logging is now handled by middleware
    
    res.status(201).json(response.success(result.user, result.message, 201));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.setPassword = async (req, res) => {
  try {
    const { password, confirmPassword, token } = req.body;
    if (!password || !confirmPassword) {
      return res.status(400).json(response.error(messages.PASSWORDS_REQUIRED, 400));
    }
    if (password !== confirmPassword) {
      return res.status(400).json(response.error(messages.PASSWORDS_REQUIRED, 400));
    }
    const result = await authService.setPassword({ token, password });
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(null, result.message, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.login = async (req, res) => {
  try {
    const result = await authService.login(req.body);
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(result, messages.LOGIN_SUCCESS, 200));
  } catch (err) {
    res.status(401).json(response.error(messages[err.message] || err.message, 401));
  }
};

exports.logout = async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(400).json(response.error(messages.AUTHORIZATION_REQUIRED, 400));
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(400).json(response.error(messages.TOKEN_REQUIRED, 400));
    }
    const result = await authService.logout({ token });
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(null, result.message, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.forceLogoutUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { User } = require('../../models');
    
    // Get user details for logging
    const user = await User.findByPk(userId, {
      attributes: ['id', 'firstName', 'lastName', 'email']
    });
    
    const result = await authService.forceLogoutUser({ userId });
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(null, result.message, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.me = async (req, res) => {
  try {
    const { userId } = req.user;
    const { User, Role, Permission } = require('../../models');
    const user = await User.findByPk(userId, {
      attributes: ['id', 'firstName', 'lastName', 'email', 'profileImg', 'status', 'bio'],
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'description'],
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['id', 'name', 'slug', 'module', 'action'],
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
      return res.status(404).json(response.error(messages.USER_NOT_FOUND, 404));
    }
    res.status(200).json(response.success(user, messages.USER_DETAILS_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json(response.error(messages.EMAIL_REQUIRED, 400));
    }
    const result = await authService.forgotPassword({ email });
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(null, result.message, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;
    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json(response.error(messages.PASSWORDS_REQUIRED, 400));
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json(response.error(messages.PASSWORDS_REQUIRED, 400));
    }
    const result = await authService.resetPassword({ token, newPassword });
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(null, result.message, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.user;
    const { firstName, lastName, profileImg, bio } = req.body;
    // Note: email is not updatable for security reasons
    const { User } = require('../../models');
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json(response.error(messages.USER_NOT_FOUND, 404));
    }
    // Update only provided fields (email is not updatable)
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (profileImg !== undefined) user.profileImg = profileImg;
    if (bio) user.bio = bio;
    await user.save();
    // Return updated user details
    const updatedUser = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      profileImg: user.profileImg,
      bio: user.bio
    };
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(updatedUser, messages.USER_UPDATED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updateUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const { firstName, lastName, email, profileImg, status, bio, roleIds } = req.body;
    const { User, Role } = require('../../models');
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json(response.error(messages.USER_NOT_FOUND, 404));
    }
    // Update provided fields (admin can update email and status)
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (profileImg !== undefined) user.profileImg = profileImg;
    if (status) user.status = status;
    if (bio) user.bio = bio;
    await user.save();
    
    // Update roles if provided
    let rolesUpdated = false;
    if (roleIds !== undefined) {
      if (roleIds && roleIds.length > 0) {
        const roles = await Role.findAll({ where: { id: { [Op.in]: roleIds } } });
        await user.setRoles(roles);
        rolesUpdated = true;
      } else {
        // If roleIds is empty array, remove all roles
        await user.setRoles([]);
        rolesUpdated = true;
      }
    }
    
    // Get user with roles for response
    const userWithRoles = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'description']
        }
      ],
      attributes: ['id', 'firstName', 'lastName', 'email', 'profileImg', 'status', 'bio']
    });
    
    const message = rolesUpdated ? messages.USER_ROLES_UPDATED : messages.USER_UPDATED;
    
    // Activity logging is now handled by middleware
    
    res.status(200).json(response.success(userWithRoles, message, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getUsers = async (req, res) => {
  try {
    let { page = 1, limit = 10, search = '' } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    // If limit is -1, return all users without pagination
    if (limit === -1) {
      const result = await authService.getUsers({ page: 1, limit: 1000000, search });
      res.status(200).json(response.success(result, messages.USERS_FETCHED, 200));
      return;
    }
    const result = await authService.getUsers({ page, limit, search });
    res.status(200).json(response.success(result, messages.USERS_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const { User, Role } = require('../../models');
    const user = await User.findByPk(userId, {
      attributes: ['id', 'firstName', 'lastName', 'email', 'profileImg', 'status', 'createdAt', 'bio'],
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'description'],
          through: { attributes: [] }
        }
      ]
    });
    if (!user) {
      return res.status(404).json(response.error(messages.USER_NOT_FOUND, 404));
    }
    res.status(200).json(response.success(user, messages.USER_DETAILS_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
}; 