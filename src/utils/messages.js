module.exports = {
  // Auth Messages
  USER_CREATED: 'User account has been created successfully. A password setup email has been sent.',
  PASSWORD_SET_SUCCESS: 'Password has been set successfully. You can now log in to your account.',
  INVALID_OR_EXPIRED_TOKEN: 'The provided token is invalid or has expired. Please try again.',
  INVALID_TOKEN_TYPE: 'Invalid token type. Please use the correct token.',
  USER_NOT_FOUND: 'User account not found. Please check your credentials.',
  PASSWORD_ALREADY_SET: 'Password has already been set for this account.',
  INVALID_CREDENTIALS: 'Invalid email or password. Please check your credentials and try again.',
  PASSWORDS_REQUIRED: 'Password and confirm password are required fields.',
  PASSWORDS_DO_NOT_MATCH: 'Password and confirm password do not match. Please try again.',
  USER_ALREADY_EXISTS: 'A user account with this email already exists.',
  ACCOUNT_INACTIVE: 'Your account has been deactivated. Please contact the administrator for assistance.',
  LOGIN_SUCCESS: 'Login successful. Welcome back!',
  LOGOUT_SUCCESS: 'You have been logged out successfully.',
  FORCE_LOGOUT_SUCCESS: 'All active sessions for this user have been terminated.',
  EMAIL_REQUIRED: 'Email address is required.',
  TOKEN_REQUIRED: 'Authentication token is required.',
  AUTHORIZATION_REQUIRED: 'Authorization header is required.',
  USER_DETAILS_FETCHED: 'User details retrieved successfully.',
  USER_UPDATED: 'User profile has been updated successfully.',
  USERS_FETCHED: 'Users list retrieved successfully.',
  
  // CMS Messages
  CMS_REQUIRED_FIELDS: 'Title, slug, and page data are required fields.',
  CMS_PAGE_CREATED: 'CMS page has been created successfully.',
  CMS_PAGE_NOT_FOUND: 'The requested CMS page was not found.',
  CMS_PAGE_UPDATED: 'CMS page has been updated successfully.',
  CMS_PAGES_FETCHED: 'CMS pages list retrieved successfully.',
  CMS_PAGE_FETCHED: 'CMS page details retrieved successfully.',
  
  // Blog Category Messages
  CATEGORY_REQUIRED_FIELDS: 'Category name and slug are required fields.',
  SLUG_MUST_BE_UNIQUE: 'This slug is already in use. Please choose a different one.',
  CATEGORY_CREATED: 'Blog category has been created successfully.',
  CATEGORY_NOT_FOUND: 'The requested blog category was not found.',
  CATEGORY_UPDATED: 'Blog category has been updated successfully.',
  CATEGORY_DELETED: 'Blog category has been deleted successfully.',
  CATEGORIES_FETCHED: 'Blog categories list retrieved successfully.',
  CATEGORY_FETCHED: 'Blog category details retrieved successfully.',
  CATEGORY_IN_USE: 'This category cannot be deleted as it is currently assigned to blogs.',
  
  // Blog Messages
  BLOG_REQUIRED_FIELDS: 'Title, description, author ID, and category ID are required fields.',
  BLOG_CREATED: 'Blog post has been created successfully.',
  BLOG_NOT_FOUND: 'The requested blog post was not found.',
  BLOG_UPDATED: 'Blog post has been updated successfully.',
  BLOG_DELETED: 'Blog post has been deleted successfully.',
  BLOGS_FETCHED: 'Blog posts list retrieved successfully.',
  BLOG_FETCHED: 'Blog post details retrieved successfully.',
  BLOG_SLUG_EXISTS: 'A blog post with this slug already exists. Please choose a different one.',
  
  // Tag Messages
  TAGS_FETCHED_SUCCESS: 'Tags list retrieved successfully.',
  TAG_CREATED: 'Tag has been created successfully.',
  TAG_UPDATED: 'Tag has been updated successfully.',
  TAG_DELETED: 'Tag has been deleted successfully.',
  
  // Attachment Messages
  ATTACHMENT_ADDED_SUCCESS: 'Files have been uploaded successfully.',
  ATTACHMENT_UPLOAD_ERROR: 'Only SVG, PNG, JPEG, JPG, WEBP, HEIF, and HEIC images are allowed.',
  ATTACHMENT_FILE_SIZE_ERROR: 'File size exceeds the maximum limit of 5MB. Please choose a smaller file.',
  ATTACHMENT_DELETED: 'File has been deleted successfully.',
  ATTACHMENT_NOT_FOUND: 'The requested file was not found.',
  
  // Role Messages
  ROLE_NAME_REQUIRED: 'Role name is required.',
  ROLE_NAME_EXISTS: 'Role name already exists.',
  ROLE_CREATED: 'Role has been created successfully.',
  ROLE_NOT_FOUND: 'The requested role was not found.',
  ROLE_UPDATED: 'Role has been updated successfully.',
  ROLE_DELETED: 'Role has been deleted successfully.',
  ROLES_FETCHED: 'Roles list retrieved successfully.',
  ROLE_FETCHED: 'Role details retrieved successfully.',
  ROLE_IN_USE: 'Cannot delete role as it is assigned to users.',
  SYSTEM_ROLE_UPDATE_DENIED: 'System roles cannot be updated.',
  SYSTEM_ROLE_DELETE_DENIED: 'System roles cannot be deleted.',
  ROLES_ASSIGNED: 'Roles assigned to user successfully.',
  USER_ROLES_FETCHED: 'User roles fetched successfully.',
  INVALID_ROLE_IDS: 'Some role IDs are invalid.',
  
  // Permission Messages
  PERMISSION_REQUIRED_FIELDS: 'Name, slug, module, and action are required.',
  PERMISSION_SLUG_EXISTS: 'Permission slug already exists.',
  PERMISSION_CREATED: 'Permission has been created successfully.',
  PERMISSION_NOT_FOUND: 'The requested permission was not found.',
  PERMISSION_UPDATED: 'Permission has been updated successfully.',
  PERMISSION_DELETED: 'Permission has been deleted successfully.',
  PERMISSIONS_FETCHED: 'Permissions list retrieved successfully.',
  PERMISSION_FETCHED: 'Permission details retrieved successfully.',
  MODULES_FETCHED: 'Available modules fetched successfully.',
  
  // General Messages
  OPERATION_SUCCESS: 'Operation completed successfully.',
  OPERATION_FAILED: 'Operation failed. Please try again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'An internal server error occurred. Please try again later.',
  NOT_FOUND: 'The requested resource was not found.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied. You do not have permission to perform this action.',
  
  // Activity Log Messages
  ACTIVITY_LOGS_RETRIEVED_SUCCESSFULLY: 'Activity logs retrieved successfully.',
  ACTIVITY_LOGS_RETRIEVAL_FAILED: 'Failed to retrieve activity logs.',
  ENTITY_ACTIVITY_LOGS_RETRIEVED_SUCCESSFULLY: 'Entity activity logs retrieved successfully.',
  ENTITY_ACTIVITY_LOGS_RETRIEVAL_FAILED: 'Failed to retrieve entity activity logs.',
  USER_ACTIVITY_SUMMARY_RETRIEVED_SUCCESSFULLY: 'User activity summary retrieved successfully.',
  USER_ACTIVITY_SUMMARY_RETRIEVAL_FAILED: 'Failed to retrieve user activity summary.',
  MY_ACTIVITY_LOGS_RETRIEVED_SUCCESSFULLY: 'Your activity logs retrieved successfully.',
  MY_ACTIVITY_LOGS_RETRIEVAL_FAILED: 'Failed to retrieve your activity logs.',
  OLD_ACTIVITY_LOGS_CLEANED_UP_SUCCESSFULLY: 'Old activity logs cleaned up successfully.',
  OLD_ACTIVITY_LOGS_CLEANUP_FAILED: 'Failed to clean up old activity logs.',
  INVALID_ENTITY_PARAMETERS: 'Invalid entity type or ID parameters.',
  USER_ID_REQUIRED: 'User ID is required.',
  INSUFFICIENT_PERMISSIONS: 'You do not have sufficient permissions to perform this action.',
  BAD_REQUEST: 'Invalid request. Please check your input.',
  CONFLICT: 'A conflict occurred. The resource may already exist.',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later.',
  MAINTENANCE_MODE: 'The system is currently under maintenance. Please try again later.',
  
  // Pagination Messages
  NO_MORE_RESULTS: 'No more results available.',
  RESULTS_FOUND: 'Results found successfully.',
  
  // Cache Messages
  CACHE_REVALIDATED: 'Cache has been revalidated successfully.',
  CACHE_REVALIDATION_FAILED: 'Cache revalidation failed, but the operation completed successfully.',
  
  // Webhook Messages
  WEBHOOK_CALLED: 'Webhook notification sent successfully.',
  WEBHOOK_FAILED: 'Webhook notification failed, but the operation completed successfully.',
  
  // User Role Messages
  USER_ROLES_ASSIGNED: 'User roles have been assigned successfully.',
  USER_ROLES_UPDATED: 'User roles have been updated successfully.',
  INVALID_ROLE_IDS: 'Some role IDs are invalid.',
  USER_CREATED_WITH_ROLES: 'User has been created with roles successfully.',
  
  // User Action Messages
  USER_FORCE_LOGGED_OUT: 'User has been force logged out successfully.',
  USER_PASSWORD_RESET: 'User password has been reset successfully.',
  USER_PASSWORD_SET: 'User password has been set successfully.',
  USER_PASSWORD_RESET_REQUESTED: 'Password reset email has been sent successfully.'
}; 