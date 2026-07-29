const { CMSPage } = require('../../models');
const response = require('../utils/response');
const axios = require('axios');
const messages = require('../utils/messages');

// Map a CMS page slug to the frontend route(s) it renders on.
// The slug stored in the DB does NOT always match the public URL
// (e.g. slug "product" is served at /instant-personal-loan), so a
// naive `/${slug}` would revalidate a path that doesn't exist.
// Returns objects of { path, type } where type 'layout' revalidates
// every page under the root layout (used for global sections).
const getRevalidateTargets = (slug) => {
  switch (slug) {
    case 'home':
      return [{ path: '/', type: 'page' }];
    case 'product':
      return [{ path: '/instant-personal-loan', type: 'page' }];
    // Global sections rendered on every page via the root layout.
    case 'header':
    case 'footer':
      return [{ path: '/', type: 'layout' }];
    // For all other slugs the URL matches the slug (e.g. about-us, career).
    default:
      return [{ path: `/${slug}`, type: 'page' }];
  }
};

// Fire the Next.js on-demand revalidation webhook for a CMS slug.
// Never throws — a revalidation failure must not fail the CMS write.
const revalidateFrontend = async (slug) => {
  const frontendUrl = process.env.FRONTEND_SITE_URL;
  const cacheSecret = process.env.CACHE_REVALIDATE_SECRET;
  if (!frontendUrl || !cacheSecret) {
    console.warn('FRONTEND_SITE_URL or CACHE_REVALIDATE_SECRET not configured, skipping cache revalidation');
    return;
  }
  const webhookUrl = `${frontendUrl}/api/revalidate`;
  for (const target of getRevalidateTargets(slug)) {
    try {
      await axios.post(webhookUrl, {
        secret: cacheSecret,
        path: target.path,
        type: target.type,
      }, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      });
      console.log(`Cache revalidated for path: ${target.path} (type: ${target.type})`);
    } catch (webhookError) {
      console.error(`Webhook call failed for ${target.path}:`, webhookError.message);
    }
  }
};

exports.createPage = async (req, res) => {
  try {
    const { title, slug, status = 'Active', pageData } = req.body;
    if (!title || !slug || !pageData) {
      return res.status(400).json(response.error(messages.CMS_REQUIRED_FIELDS || 'title, slug, and pageData are required', 400));
    }
    const page = await CMSPage.create({ 
      title, 
      slug, 
      status, 
      pageData,
      approvalStatus: 'Approved', // New pages are automatically approved
      lastApprovedBy: req.user.id,
      lastApprovedAt: new Date()
    });
    res.status(201).json(response.success(page, messages.CMS_PAGE_CREATED || 'CMS page created successfully', 201));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.updatePage = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, status, pageData } = req.body;
    const { CMSPage } = require('../../models');
    
    console.log('=== UPDATE PAGE DEBUG ===');
    console.log('Page ID:', id);
    console.log('Request body:', req.body);
    console.log('Extracted data:', { title, slug, status, pageData });
    console.log('pageData type:', typeof pageData);
    console.log('pageData value:', pageData);
    
    const page = await CMSPage.findByPk(id);
    if (!page) {
      return res.status(404).json(response.error(messages.CMS_PAGE_NOT_FOUND || 'CMS page not found', 404));
    }
    
    console.log('Found page:', {
      id: page.id,
      title: page.title,
      slug: page.slug,
      status: page.status,
      pageData: page.pageData,
      approvalStatus: page.approvalStatus
    });

    // Check if user has approval permission
    const hasApprovalPermission = req.user.permissions && req.user.permissions.includes('cms.approve');
    
    console.log('=== PERMISSION CHECK DEBUG ===');
    console.log('User ID:', req.user.id);
    console.log('User permissions:', req.user.permissions);
    console.log('Has approval permission:', hasApprovalPermission);
    console.log('Permission check result:', req.user.permissions?.includes('cms.approve'));
    
    if (hasApprovalPermission) {
      // User can directly update the page
      console.log('User has approval permission, updating page directly');
      console.log('Current pageData:', page.pageData);
      console.log('New pageData:', pageData);
      
      if (title !== undefined) page.title = title;
      if (slug !== undefined) page.slug = slug;
      if (status !== undefined) page.status = status;
      if (pageData !== undefined) {
        page.pageData = pageData;
        console.log('Updated pageData to:', page.pageData);
      }
      
      page.approvalStatus = 'Approved';
      page.lastApprovedBy = req.user.id;
      page.lastApprovedAt = new Date();
      
      // Clear any pending changes
      page.notApprovedData = null;
      page.pendingChanges = null;
      
      console.log('Saving page with updated data...');
      
      // Try using update method for better JSONB handling
      const updateData = {
        pageData: page.pageData,
        approvalStatus: page.approvalStatus,
        lastApprovedBy: page.lastApprovedBy,
        lastApprovedAt: page.lastApprovedAt,
        notApprovedData: null,
        pendingChanges: null
      };
      
      if (title !== undefined) updateData.title = title;
      if (slug !== undefined) updateData.slug = slug;
      if (status !== undefined) updateData.status = status;
      
      console.log('Update data:', updateData);
      
      await CMSPage.update(updateData, { where: { id } });
      console.log('Page updated using update method');
      
      // Reload the page to get updated data
      await page.reload();
      console.log('Page reloaded after update. Final pageData:', page.pageData);
      
      // Double-check by querying the database directly
      const verifyPage = await CMSPage.findByPk(id);
      console.log('Database verification - pageData:', verifyPage?.pageData);
      console.log('Database verification - approvalStatus:', verifyPage?.approvalStatus);
      
      // Call Next.js webhook to revalidate the correct frontend route(s)
      await revalidateFrontend(page.slug);

      console.log('=== SENDING RESPONSE ===');
      console.log('Response page data:', page.pageData);
      console.log('Response page object:', page.toJSON());
      
      res.status(200).json(response.success(page, messages.CMS_PAGE_UPDATED || 'CMS page updated successfully', 200));
    } else {
      // User doesn't have approval permission, store changes for approval
      const pendingData = {};
      const changes = [];
      
      // Only track pageData changes since title, slug, and status are rarely changed
      if (pageData !== undefined) {
        pendingData.pageData = pageData;
        changes.push('Page content updated');
      }
      
      if (Object.keys(pendingData).length > 0) {
        page.notApprovedData = pendingData;
        page.pendingChanges = {
          requestedBy: req.user.id,
          requestedAt: new Date(),
          changes: changes,
          requestedByUser: req.user.name || req.user.email
        };
        page.approvalStatus = 'Pending';
        
        await page.save();
        
        res.status(200).json(response.success({
          message: 'Changes saved for approval',
          page: page,
          pendingChanges: page.pendingChanges
        }, 'Changes saved for approval. They will be applied once approved by an authorized user.', 200));
      } else {
        res.status(200).json(response.success(page, 'No changes detected', 200));
      }
    }
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

// New method to approve pending changes
exports.approveChanges = async (req, res) => {
  try {
    const { id } = req.params;
    
    const page = await CMSPage.findByPk(id);
    if (!page) {
      return res.status(404).json(response.error(messages.CMS_PAGE_NOT_FOUND || 'CMS page not found', 404));
    }
    
    if (page.approvalStatus !== 'Pending') {
      return res.status(400).json(response.error('No pending changes to approve', 400));
    }
    
    // Apply the pending changes - only pageData
    if (page.notApprovedData?.pageData !== undefined) {
      page.pageData = page.notApprovedData.pageData;
    }
    
    page.approvalStatus = 'Approved';
    page.lastApprovedBy = req.user.id;
    page.lastApprovedAt = new Date();
    
    // Clear pending data
    page.notApprovedData = null;
    page.pendingChanges = null;
    
    await page.save();
    
    // Call Next.js webhook to revalidate the correct frontend route(s)
    await revalidateFrontend(page.slug);

    res.status(200).json(response.success(page, 'Changes approved and applied successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

// New method to reject pending changes
exports.rejectChanges = async (req, res) => {
  try {
    const { id } = req.params;
    
    const page = await CMSPage.findByPk(id);
    if (!page) {
      return res.status(404).json(response.error(messages.CMS_PAGE_NOT_FOUND || 'CMS page not found', 404));
    }
    
    if (page.approvalStatus !== 'Pending') {
      return res.status(400).json(response.error('No pending changes to reject', 400));
    }
    
    // Reject the changes
    page.approvalStatus = 'Rejected';
    page.lastApprovedBy = req.user.id;
    page.lastApprovedAt = new Date();
    
    // Clear pending data
    page.notApprovedData = null;
    page.pendingChanges = null;
    
    await page.save();
    
    res.status(200).json(response.success(page, 'Changes rejected successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

// New method to get pages with pending changes
exports.getPendingApprovals = async (req, res) => {
  try {
    const pages = await CMSPage.findAll({
      where: {
        approvalStatus: 'Pending'
      },
      attributes: ['id', 'title', 'slug', 'status', 'pendingChanges', 'createdAt', 'updatedAt'],
      order: [['updatedAt', 'DESC']]
    });
    
    res.status(200).json(response.success(pages, 'Pending approvals fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

// New method to get change diff for a specific page
exports.getChangeDiff = async (req, res) => {
  try {
    const { id } = req.params;
    
    const page = await CMSPage.findByPk(id);
    if (!page) {
      return res.status(404).json(response.error(messages.CMS_PAGE_NOT_FOUND || 'CMS page not found', 404));
    }
    
    if (page.approvalStatus !== 'Pending') {
      return res.status(400).json(response.error('No pending changes to show', 404));
    }
    
    const diff = {
      current: {
        pageData: page.pageData
      },
      pending: {
        pageData: page.notApprovedData?.pageData
      },
      changes: page.pendingChanges
    };
    
    res.status(200).json(response.success(diff, 'Change diff fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.listPages = async (req, res) => {
  try {
    const { CMSPage } = require('../../models');
    const pages = await CMSPage.findAll({
      attributes: ['id', 'title', 'slug', 'status', 'approvalStatus', 'createdAt', 'updatedAt'],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(response.success(pages, messages.CMS_PAGES_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getPageById = async (req, res) => {
  try {
    const { id } = req.params;
    const { CMSPage } = require('../../models');
    const page = await CMSPage.findByPk(id);
    if (!page) {
      return res.status(404).json(response.error(messages.CMS_PAGE_NOT_FOUND, 404));
    }
    res.status(200).json(response.success(page, messages.CMS_PAGE_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
};

exports.getPageBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const { CMSPage } = require('../../models');
    const page = await CMSPage.findOne({ where: { slug, status: 'Active', approvalStatus: 'Approved' } });
    if (!page) {
      return res.status(404).json(response.error(messages.CMS_PAGE_NOT_FOUND, 404));
    }
    res.status(200).json(response.success(page, messages.CMS_PAGE_FETCHED, 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
}; 