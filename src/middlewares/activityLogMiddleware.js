const ActivityLogService = require('../services/activityLogService');
const { getClientIP } = require('../utils/response');

/**
 * Middleware to automatically log user activities
 * @param {Object} options - Configuration options
 * @param {string} options.module - Module name (users, roles, blogs, cms)
 * @param {string} options.action - Action being performed (create, update, delete, activate, deactivate)
 * @param {string} options.entityType - Type of entity (User, Role, Blog, CMSPage)
 * @param {Function} options.getEntityId - Function to extract entity ID from request/response
 * @param {Function} options.getEntityName - Function to extract entity name from request/response
 * @param {Function} options.getOldValues - Function to extract old values (for updates)
 * @param {Function} options.getNewValues - Function to extract new values
 * @param {Function} options.getMetadata - Function to extract additional metadata
 */
const activityLogMiddleware = (options) => {
  return async (req, res, next) => {
    // Store original response methods
    const originalJson = res.json;
    const originalSend = res.send;
    
    // Override response methods to capture response data
    res.json = function(data) {
      // Ensure we store the actual data object, not a string
      try {
        res.locals.responseData = typeof data === 'string' ? JSON.parse(data) : data;
      } catch (error) {
        console.error('❌ Error parsing JSON in res.json:', error);
        res.locals.responseData = data; // Fallback to original data
      }
      return originalJson.call(this, data);
    };
    
    res.send = function(data) {
      // Ensure we store the actual data object, not a string
      try {
        res.locals.responseData = typeof data === 'string' ? JSON.parse(data) : data;
      } catch (error) {
        console.error('❌ Error parsing JSON in res.send:', error);
        res.locals.responseData = data; // Fallback to original data
      }
      return originalSend.call(this, data);
    };

    // Store request start time
    req.startTime = Date.now();

    // Continue to next middleware/route handler
    next();

    // After response is sent, log the activity
    res.on('finish', async () => {
      try {
        // Only log successful operations (2xx status codes)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // For login operations, we need to get userId from response data
          // For other operations, we get it from req.user
          let userId = req.user?.id;
          
          // Extract entity information first
          const entityId = options.getEntityId ? await options.getEntityId(req, res) : null;
          
          // Debug logging for entity extraction
          console.log('🔍 Entity extraction debug:', {
            action: options.action,
            hasGetEntityId: !!options.getEntityId,
            entityId,
            reqUser: req.user?.id,
            initialUserId: userId
          });
          
          // If no user context but we have entity ID, try to extract user ID from response
          if (!userId && entityId) {
            // For login, set-password, logout, and password-reset operations, the entity ID is the user ID
            if (options.action === 'login' || options.action === 'set-password' || options.action === 'logout' || options.action === 'password-reset') {
              userId = entityId;
              console.log('✅ Set userId from entityId for', options.action, ':', userId);
            }
          }
          
          console.log('🔍 Final userId check:', {
            action: options.action,
            entityId,
            finalUserId: userId
          });
          
          if (!userId) {
            console.log('❌ No user ID available for activity logging, skipping...');
            return; // No user context, skip logging
          }

          // Extract other entity information
          const entityName = options.getEntityName ? await options.getEntityName(req, res) : null;
          const oldValues = options.getOldValues ? await options.getOldValues(req, res) : null;
          const newValues = options.getNewValues ? await options.getNewValues(req, res) : null;
          const metadata = options.getMetadata ? await options.getMetadata(req, res) : null;

          // Debug logging
          console.log('Activity Log Middleware Debug:', {
            module: options.module,
            action: options.action,
            entityType: options.entityType,
            entityId,
            entityName,
            userId,
            responseData: res.locals.responseData,
            responseDataKeys: res.locals.responseData ? Object.keys(res.locals.responseData) : null,
            responseDataDataKeys: res.locals.responseData?.data ? Object.keys(res.locals.responseData.data) : null,
            hasOldValues: !!oldValues,
            hasNewValues: !!newValues
          });

          // Only log if we have an entity ID
          if (entityId) {
            console.log('✅ Logging activity with entity ID:', entityId);
          } else {
            console.log('❌ Skipping activity log - no entity ID found');
            console.log('Request body:', req.body);
            console.log('Response data structure:', JSON.stringify(res.locals.responseData, null, 2));
          }
          
          if (entityId) {
            await ActivityLogService.logActivity({
              userId,
              module: options.module,
              action: options.action,
              entityType: options.entityType,
              entityId,
              entityName,
              oldValues,
              newValues,
              ipAddress: getClientIP(req),
              userAgent: req.get('User-Agent'),
              description: generateDescription(options.module, options.action, entityName),
              metadata
            });
          }
        }
      } catch (error) {
        // Don't let logging errors affect the main response
        console.error('Error logging activity:', error);
      }
    });
  };
};

/**
 * Generate human-readable description for the activity
 */
const generateDescription = (module, action, entityName) => {
  const moduleNames = {
    'users': 'User',
    'roles': 'Role',
    'blogs': 'Blog',
    'cms': 'CMS Page',
    'blog-categories': 'Blog Category',
    'tags': 'Tag'
  };

  const actionNames = {
    'create': 'created',
    'update': 'updated',
    'delete': 'deleted',
    'activate': 'activated',
    'deactivate': 'deactivated',
    'approve': 'approved',
    'reject': 'rejected',
    'login': 'logged in',
    'logout': 'logged out',
    'set-password': 'set password',
    'forgot-password': 'requested password reset',
    'password-reset': 'reset password',
    'role-assign': 'assigned roles to',
    'permission-assign': 'assigned permissions to'
  };

  const moduleName = moduleNames[module] || module;
  const actionName = actionNames[action] || action;
  
  if (entityName) {
    return `${moduleName} "${entityName}" was ${actionName}`;
  }
  
  return `${moduleName} was ${actionName}`;
};

/**
 * Helper functions for common entity extraction patterns
 */
const entityExtractors = {
  // Extract entity ID from request body or params
  fromBodyOrParams: (req, res) => {
    return req.body.id || req.params.id || req.body.userId || req.params.userId;
  },

  // Extract entity ID from response data
  fromResponse: (req, res) => {
    const responseData = res.locals.responseData;
    if (responseData && responseData.data) {
      return responseData.data.id || responseData.data.userId;
    }
    return null;
  },

  // Extract entity ID from response data (alias for fromResponse)
  getEntityIdFromResponse: (req, res) => {
    const responseData = res.locals.responseData;
    console.log('🔍 getEntityIdFromResponse - responseData:', responseData);
    console.log('🔍 getEntityIdFromResponse - responseData.data:', responseData?.data);
    
    if (responseData && responseData.data) {
      // For create operations, the response.data should contain the created entity
      if (responseData.data.id) {
        console.log('✅ Found ID in response.data.id:', responseData.data.id);
        return responseData.data.id;
      }
      if (responseData.data.userId) {
        console.log('✅ Found ID in response.data.userId:', responseData.data.userId);
        return responseData.data.userId;
      }
      
      // Additional fallback for different response structures
      if (responseData.data.user && responseData.data.user.id) {
        console.log('✅ Found ID in response.data.user.id:', responseData.data.user.id);
        return responseData.data.user.id;
      }
    }
    
    // Fallback to request body if no ID found in response
    if (req.body.id) {
      console.log('✅ Found ID in request body:', req.body.id);
      return req.body.id;
    }
    if (req.body.userId) {
      console.log('✅ Found ID in request body userId:', req.body.userId);
      return req.body.userId;
    }
    
    console.log('❌ No entity ID found in response or request');
    return null;
  },

  // Extract entity ID from login response (special case for auth operations)
  getEntityIdFromLoginResponse: (req, res) => {
    const responseData = res.locals.responseData;
    console.log('🔍 getEntityIdFromLoginResponse - responseData:', responseData);
    
    if (responseData && responseData.data) {
      // Login response has user data directly in response.data
      if (responseData.data.user && responseData.data.user.id) {
        console.log('✅ Found user ID in login response:', responseData.data.user.id);
        return responseData.data.user.id;
      }
      // Fallback to response.data.id if user structure is different
      if (responseData.data.id) {
        console.log('✅ Found ID in login response:', responseData.data.id);
        return responseData.data.id;
      }
    }
    
    console.log('❌ No user ID found in login response');
    return null;
  },

  // Extract entity ID from request params
  getEntityIdFromParams: (req, res) => {
    return req.params.id || req.params.userId;
  },

  // Extract entity ID from request body
  getEntityIdFromBody: (req, res) => {
    return req.body.id || req.body.userId;
  },

  // Extract entity ID from request (body, params, or user context)
  getEntityIdFromRequest: (req, res) => {
    return req.body.id || req.params.id || req.body.userId || req.params.userId || req.user?.id;
  },

  // Extract entity ID for logout operations (from JWT token)
  getEntityIdFromLogoutRequest: (req, res) => {
    // For logout, we need to extract user ID from the JWT token
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        // Decode JWT token to get user ID (without verification since we're just logging)
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        if (payload.userId) {
          console.log('✅ Found user ID from JWT token for logout:', payload.userId);
          return payload.userId;
        }
      } catch (error) {
        console.log('❌ Could not decode JWT token for logout logging:', error.message);
      }
    }
    
    // Fallback to user context if available
    if (req.user?.id) {
      console.log('✅ Found user ID from req.user for logout:', req.user.id);
      return req.user.id;
    }
    
    console.log('❌ No user ID found for logout logging');
    return null;
  },

  // Extract entity ID for set-password operations (from JWT token)
  getEntityIdFromSetPasswordRequest: (req, res) => {
    // For set-password, we need to extract user ID from the JWT token
    const { token } = req.body;
    if (token) {
      try {
        // Decode JWT token to get user ID (without verification since we're just logging)
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        if (payload.userId) {
          console.log('✅ Found user ID from JWT token for set-password:', payload.userId);
          return payload.userId;
        }
      } catch (error) {
        console.log('❌ Could not decode JWT token for set-password logging:', error.message);
      }
    }
    
    console.log('❌ No user ID found for set-password logging');
    return null;
  },

  // Extract entity ID for forgot-password operations (from email in request body)
  getEntityIdFromForgotPasswordRequest: async (req, res) => {
    // For forgot-password, we need to find the user by email
    const { email } = req.body;
    if (email) {
      try {
        const { User } = require('../../../models');
        const user = await User.findOne({ where: { email }, attributes: ['id'] });
        if (user) {
          console.log('✅ Found user ID from email for forgot-password:', user.id);
          return user.id;
        }
      } catch (error) {
        console.log('❌ Could not find user by email for forgot-password logging:', error.message);
      }
    }
    
    console.log('❌ No user ID found for forgot-password logging');
    return null;
  },

  // Extract entity ID for reset-password operations (from JWT token)
  getEntityIdFromResetPasswordRequest: (req, res) => {
    // For reset-password, we need to extract user ID from the JWT token
    const { token } = req.body;
    if (token) {
      try {
        // Decode JWT token to get user ID (without verification since we're just logging)
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        if (payload.userId) {
          console.log('✅ Found user ID from JWT token for reset-password:', payload.userId);
          return payload.userId;
        }
      } catch (error) {
        console.log('❌ Could not decode JWT token for reset-password logging:', error.message);
      }
    }
    
    console.log('❌ No user ID found for reset-password logging');
    return null;
  },

  // Extract entity name from login response (special case for auth operations)
  getEntityNameFromLoginResponse: (req, res) => {
    const responseData = res.locals.responseData;
    
    if (responseData && responseData.data) {
      // Login response has user data directly in response.data
      if (responseData.data.user) {
        const user = responseData.data.user;
        if (user.firstName && user.lastName) {
          return `${user.firstName} ${user.lastName}`;
        }
        if (user.email) {
          return user.email;
        }
      }
      // Fallback to response.data if user structure is different
      if (responseData.data.firstName && responseData.data.lastName) {
        return `${responseData.data.firstName} ${responseData.data.lastName}`;
      }
      if (responseData.data.email) {
        return responseData.data.email;
      }
    }
    
    return null;
  },

  // Extract entity name for logout operations (from JWT token)
  getEntityNameFromLogoutRequest: (req, res) => {
    // For logout, we need to extract user name from the JWT token
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        // Decode JWT token to get user info (without verification since we're just logging)
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        if (payload.firstName && payload.lastName) {
          const fullName = `${payload.firstName} ${payload.lastName}`;
          console.log('✅ Found user name from JWT token for logout:', fullName);
          return fullName;
        }
        if (payload.email) {
          console.log('✅ Found user email from JWT token for logout:', payload.email);
          return payload.email;
        }
      } catch (error) {
        console.log('❌ Could not decode JWT token for logout name extraction:', error.message);
      }
    }
    
    // Fallback to user context if available
    if (req.user?.firstName && req.user?.lastName) {
      const fullName = `${req.user.firstName} ${req.user.lastName}`;
      console.log('✅ Found user name from req.user for logout:', fullName);
      return fullName;
    }
    if (req.user?.email) {
      console.log('✅ Found user email from req.user for logout:', req.user.email);
      return req.user.email;
    }
    
    console.log('❌ No user name found for logout logging');
    return null;
  },

  // Extract entity name from request body
  nameFromBody: (req, res) => {
    return req.body.name || req.body.title || req.body.firstName || req.body.email;
  },

  // Extract entity name from response data
  nameFromResponse: (req, res) => {
    const responseData = res.locals.responseData;
    if (responseData && responseData.data) {
      return responseData.data.name || responseData.data.title || 
             (responseData.data.firstName && responseData.data.lastName ? 
              `${responseData.data.firstName} ${responseData.data.lastName}` : null) ||
             responseData.data.email;
    }
    return null;
  },

  // Extract entity name from response data (alias for nameFromResponse)
  getEntityNameFromResponse: (req, res) => {
    const responseData = res.locals.responseData;
    if (responseData && responseData.data) {
      // For roles, blogs, CMS pages - try to get name/title
      if (responseData.data.name) return responseData.data.name;
      if (responseData.data.title) return responseData.data.title;
      
      // For users - try to get firstName + lastName
      if (responseData.data.firstName && responseData.data.lastName) {
        return `${responseData.data.firstName} ${responseData.data.lastName}`;
      }
      
      // For other entities - try email or any other identifier
      if (responseData.data.email) return responseData.data.email;
      
      // For blog categories
      if (responseData.data.categoryName) return responseData.data.categoryName;
      
      // For tags
      if (responseData.data.tagName) return responseData.data.tagName;
    }
    return null;
  },

  // Extract entity name from request body (alias for nameFromBody)
  getNameFromBody: (req, res) => {
    return req.body.name || req.body.title || req.body.firstName || req.body.email;
  },

  // Extract entity name from request params (for delete operations)
  getNameFromParams: (req, res) => {
    // Try to get name from URL params or query
    return req.params.name || req.query.name || req.params.title || req.query.title;
  },

  // Extract entity name from multiple sources (preferred method)
  getEntityNameFromMultipleSources: (req, res) => {
    console.log('🔍 getEntityNameFromMultipleSources - starting extraction');
    
    // First try response data
    const responseData = res.locals.responseData;
    if (responseData && responseData.data) {
      if (responseData.data.data) {
        // For create operations
        const data = responseData.data.data;
        console.log('🔍 Checking response.data.data:', data);
        
        // Check for delete operation responses first
        if (data.deletedRole && data.deletedRole.name) {
          console.log('✅ Found deletedRole name:', data.deletedRole.name);
          return data.deletedRole.name;
        }
        if (data.deletedBlog && data.deletedBlog.title) {
          console.log('✅ Found deletedBlog title:', data.deletedBlog.title);
          return data.deletedBlog.title;
        }
        if (data.deletedCategory && data.deletedCategory.name) {
          console.log('✅ Found deletedCategory name:', data.deletedCategory.name);
          return data.deletedCategory.name;
        }
        
        // Check for CMS page responses
        if (data.page && data.page.title) {
          console.log('✅ Found CMS page title in response.data.data.page.title:', data.page.title);
          return data.page.title;
        }
        // Check for CMS page responses in nested structure
        if (data.data && data.data.page && data.data.page.title) {
          console.log('✅ Found CMS page title in response.data.data.page.title:', data.data.page.title);
          return data.data.page.title;
        }
        
        if (data.name) {
          console.log('✅ Found name in response.data.data.name:', data.name);
          return data.name;
        }
        if (data.title) {
          console.log('✅ Found title in response.data.data.title:', data.title);
          return data.title;
        }
        if (data.firstName && data.lastName) {
          const fullName = `${data.firstName} ${data.lastName}`;
          console.log('✅ Found name in response.data.data.firstName+lastName:', fullName);
          return fullName;
        }
        if (data.email) {
          console.log('✅ Found email in response.data.data.email:', data.email);
          return data.email;
        }
        
        // Check if it's a user object
        if (data.user && data.user.firstName && data.user.lastName) {
          const fullName = `${data.user.firstName} ${data.user.lastName}`;
          console.log('✅ Found name in response.data.data.user.firstName+lastName:', fullName);
          return fullName;
        }
        if (data.user && data.user.email) {
          console.log('✅ Found name in response.data.data.user.email:', data.user.email);
          return data.user.email;
        }
      } else {
        // For direct responses
        const data = responseData.data;
        console.log('🔍 Checking response.data:', data);
        
        // Check for delete operation responses first
        if (data.deletedRole && data.deletedRole.name) {
          console.log('✅ Found deletedRole name:', data.deletedRole.name);
          return data.deletedRole.name;
        }
        if (data.deletedBlog && data.deletedBlog.title) {
          console.log('✅ Found deletedBlog title:', data.deletedBlog.title);
          return data.deletedBlog.title;
        }
        if (data.deletedCategory && data.deletedCategory.name) {
          console.log('✅ Found deletedCategory name:', data.deletedCategory.name);
          return data.deletedCategory.name;
        }
        
        // Check for CMS page responses
        if (data.page && data.page.title) {
          console.log('✅ Found CMS page title in response.data.page.title:', data.page.title);
          return data.page.title;
        }
        // Check for CMS page responses in nested structure
        if (data.data && data.data.page && data.data.page.title) {
          console.log('✅ Found CMS page title in response.data.data.page.title:', data.data.page.title);
          return data.data.page.title;
        }
        
        if (data.name) {
          console.log('✅ Found name in response.data.name:', data.name);
          return data.name;
        }
        if (data.title) {
          console.log('✅ Found title in response.data.title:', data.title);
          return data.title;
        }
        if (data.firstName && data.lastName) {
          const fullName = `${data.firstName} ${data.lastName}`;
          console.log('✅ Found name in response.data.firstName+lastName:', fullName);
          return fullName;
        }
        if (data.email) {
          console.log('✅ Found email in response.data.email:', data.email);
          return data.email;
        }
        
        // Check if it's a user object
        if (data.user && data.user.firstName && data.user.lastName) {
          const fullName = `${data.user.firstName} ${data.user.lastName}`;
          console.log('✅ Found name in response.data.user.firstName+lastName:', fullName);
          return fullName;
        }
        if (data.user && data.user.email) {
          console.log('✅ Found name in response.data.user.email:', data.user.email);
          return data.user.email;
        }
      }
    }
    
    // Fallback to request body
    console.log('🔍 Checking request body:', req.body);
    if (req.body.name) {
      console.log('✅ Found name in request body:', req.body.name);
      return req.body.name;
    }
    if (req.body.title) {
      console.log('✅ Found title in request body:', req.body.title);
      return req.body.title;
    }
    if (req.body.firstName && req.body.lastName) {
      const fullName = `${req.body.firstName} ${req.body.lastName}`;
      console.log('✅ Found name in request body firstName+lastName:', fullName);
      return fullName;
    }
    if (req.body.email) {
      console.log('✅ Found email in request body:', req.body.email);
      return req.body.email;
    }
    
    // Fallback to URL params
    console.log('🔍 Checking URL params:', req.params);
    if (req.params.name) {
      console.log('✅ Found name in URL params:', req.params.name);
      return req.params.name;
    }
    if (req.params.title) {
      console.log('✅ Found title in URL params:', req.params.title);
      return req.params.title;
    }
    
    console.log('❌ No entity name found in any source');
    return null;
  },

  // Extract old values for updates
  oldValuesFromRequest: (req, res) => {
    // This would typically come from a previous GET request or stored state
    // For now, return null as it's complex to implement automatically
    return null;
  },

  // Extract new values from request body
  newValuesFromBody: (req, res) => {
    // Return a sanitized version of the request body
    const body = { ...req.body };
    delete body.password; // Don't log passwords
    delete body.confirmPassword;
    return Object.keys(body).length > 0 ? body : null;
  },

  // Extract old values from request (alias for oldValuesFromRequest)
  getOldValuesFromRequest: (req, res) => {
    // This would typically come from a previous GET request or stored state
    // For now, return null as it's complex to implement automatically
    return null;
  },

  // Extract new values from response (alias for newValuesFromResponse)
  getNewValuesFromResponse: (req, res) => {
    const responseData = res.locals.responseData;
    if (responseData && responseData.data) {
      // For create operations, the response.data.data should contain the created entity
      let data;
      if (responseData.data.data) {
        data = { ...responseData.data.data };
      } else {
        data = { ...responseData.data };
      }
      
      delete data.password; // Don't log passwords
      delete data.confirmPassword;
      delete data.createdAt; // Don't log timestamps
      delete data.updatedAt;
      delete data.id; // Don't log ID in new values
      
      return Object.keys(data).length > 0 ? data : null;
    }
    return null;
  },

  // Extract new values from request body (alias for newValuesFromBody)
  getNewValuesFromBody: (req, res) => {
    // Return a sanitized version of the request body
    const body = { ...req.body };
    delete body.password; // Don't log passwords
    delete body.confirmPassword;
    return Object.keys(body).length > 0 ? body : null;
  }
};

module.exports = {
  activityLogMiddleware,
  entityExtractors
}; 