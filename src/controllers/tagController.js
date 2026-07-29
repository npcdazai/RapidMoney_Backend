const { Tag } = require('../../models');
const response = require('../utils/response');
const messages = require('../utils/messages');

exports.listTags = async (req, res) => {
  try {
    const tags = await Tag.findAll({
      attributes: ['id', 'name', 'createdAt', 'updatedAt'],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(response.success(tags, messages.TAGS_FETCHED_SUCCESS || 'Tags fetched successfully', 200));
  } catch (err) {
    res.status(400).json(response.error(messages[err.message] || err.message, 400));
  }
}; 