const { User, Token, Role, Permission } = require('../../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const messages = require('../utils/messages');
const { sendMail, testEmailConfig } = require('../utils/email');
const createPasswordTemplate = require('../utils/emailTemplates/createPassword');
const resetPasswordTemplate = require('../utils/emailTemplates/resetPassword');
const config = require('../../config/config.json');

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const SET_PASSWORD_EXPIRY = '1h';

// Helper function to cleanup expired tokens
const cleanupExpiredTokens = async () => {
  try {
    await Token.destroy({
      where: {
        expiresAt: {
          [Op.lt]: new Date()
        }
      }
    });
  } catch (error) {
    console.error('Error cleaning up expired tokens:', error);
  }
};

exports.createUser = async ({ firstName, lastName, email, profileImg, roleIds = [] }) => {
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) throw new Error('USER_ALREADY_EXISTS');
    
    const user = await User.create({ firstName, lastName, email, profileImg, password: null, passwordSet: false });
    
    // Assign roles if provided
    if (roleIds && roleIds.length > 0) {
      const roles = await Role.findAll({ where: { id: { [Op.in]: roleIds } } });
      if (roles.length > 0) {
        await user.setRoles(roles);
      }
    }
    
    // Test email configuration before sending
    const emailConfigValid = await testEmailConfig();
    if (!emailConfigValid) {
      console.error('Email configuration is invalid. User created but email not sent.');
      return { 
        message: 'User created but email service is not configured properly. Please contact administrator.',
        user: user
      };
    }
    
    const token = jwt.sign({ 
      userId: user.id, 
      email: user.email, 
      type: 'set_password',
      firstName: user.firstName,
      lastName: user.lastName
    }, JWT_SECRET, { expiresIn: SET_PASSWORD_EXPIRY });
    const setPasswordLink = `${process.env.FRONTEND_ADMIN_SITE_URL}/auth/create-password?token=${token}`;
    
    console.log('Sending create password email to:', email);
    console.log('Set password link:', setPasswordLink);
    
    await sendMail({
      to: user.email,
      subject: 'Set Your Password - Rapid Money',
      html: createPasswordTemplate(user.firstName, setPasswordLink),
    });
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    return { 
      message: messages.USER_CREATED,
      user: user
    };
  } catch (error) {
    console.error('Error in createUser:', error);
    throw error;
  }
};

exports.setPassword = async ({ token, password }) => {
  try {
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw new Error('INVALID_OR_EXPIRED_TOKEN');
    }
    if (payload.type !== 'set_password') throw new Error('INVALID_TOKEN_TYPE');
    const user = await User.findByPk(payload.userId);
    if (!user) throw new Error('USER_NOT_FOUND');
    if (user.passwordSet) throw new Error('PASSWORD_ALREADY_SET');
    const hash = await bcrypt.hash(password, 10);
    user.password = hash;
    user.passwordSet = true;
    await user.save();
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    return { message: messages.PASSWORD_SET_SUCCESS };
  } catch (error) {
    throw error;
  }
};

exports.login = async ({ email, password }) => {
  try {
    const user = await User.findOne({ 
      where: { email },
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
    if (!user || !user.passwordSet) {
      // Note: Failed login attempts cannot be logged here since we don't have user ID
      // The middleware will handle successful login logging with proper IP addresses
      throw new Error('INVALID_CREDENTIALS');
    }
    
    // Check if user account is active
    if (user.status === 'Inactive') {
      // Note: Failed login attempts cannot be logged here since we don't have user ID
      // The middleware will handle successful login logging with proper IP addresses
      throw new Error('ACCOUNT_INACTIVE');
    }
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      // Note: Failed login attempts cannot be logged here since we don't have user ID
      // The middleware will handle successful login logging with proper IP addresses
      throw new Error('INVALID_CREDENTIALS');
    }
    
    // Cleanup expired tokens first
    await cleanupExpiredTokens();
    
    // Remove all existing tokens for this user to ensure single session
    await Token.destroy({ where: { userId: user.id } });
    
    const expiresIn = '7d';
    const token = jwt.sign({ 
      userId: user.id, 
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    }, JWT_SECRET, { expiresIn });
    // Calculate expiry date
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await Token.create({ userId: user.id, token, expiresAt });
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    // Return user details with token
    return {
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImg: user.profileImg,
        status: user.status,
        roles: user.roles
      }
    };
  } catch (error) {
    throw error;
  }
};

exports.logout = async ({ token }) => {
  try {
    // Remove the token from the Token table
    await Token.destroy({ where: { token } });
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    return { message: messages.LOGOUT_SUCCESS };
  } catch (error) {
    throw error;
  }
};

exports.forceLogoutUser = async ({ userId }) => {
  try {
    // Remove all tokens for a specific user
    await Token.destroy({ where: { userId } });
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    return { message: messages.FORCE_LOGOUT_SUCCESS };
  } catch (error) {
    throw error;
  }
};

exports.forgotPassword = async ({ email }) => {
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error('USER_NOT_FOUND');
    
    // Test email configuration before sending
    const emailConfigValid = await testEmailConfig();
    if (!emailConfigValid) {
      throw new Error('Email service is not configured properly. Please contact administrator.');
    }
    
    // Generate reset token (JWT)
    const resetToken = jwt.sign({ 
      userId: user.id, 
      email: user.email, 
      type: 'reset_password',
      firstName: user.firstName,
      lastName: user.lastName
    }, JWT_SECRET, { expiresIn: '1h' });
    const resetPasswordLink = `${process.env.FRONTEND_ADMIN_SITE_URL}/auth/reset-password?token=${resetToken}`;
    
    console.log('Sending reset password email to:', email);
    console.log('Reset password link:', resetPasswordLink);
    
    await sendMail({
      to: user.email,
      subject: 'Reset Your Password - Rapid Money',
      html: resetPasswordTemplate(user.firstName, resetPasswordLink),
    });
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    return { message: 'Password reset email sent successfully. Please check your email.' };
  } catch (error) {
    console.error('Error in forgotPassword:', error);
    throw error;
  }
};

exports.resetPassword = async ({ token, newPassword }) => {
  try {
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw new Error('INVALID_OR_EXPIRED_TOKEN');
    }
    if (payload.type !== 'reset_password') throw new Error('INVALID_TOKEN_TYPE');
    const user = await User.findByPk(payload.userId);
    if (!user) throw new Error('USER_NOT_FOUND');
    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    user.passwordSet = true;
    await user.save();
    
    // Note: Activity logging is now handled by middleware in the controller layer
    // This prevents duplicate logging and ensures IP addresses are captured
    
    return { message: 'Password reset successfully. You can now log in.' };
  } catch (error) {
    throw error;
  }
};

exports.getUsers = async ({ page = 1, limit = 10, search = '' }) => {
  try {
    const offset = (page - 1) * limit;
    const whereClause = search ? {
      [Op.or]: [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ]
    } : {};

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'description'],
          through: { attributes: [] }
        }
      ],
      attributes: ['id', 'firstName', 'lastName', 'email', 'profileImg', 'status', 'createdAt', 'bio'],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    throw error;
  }
}; 