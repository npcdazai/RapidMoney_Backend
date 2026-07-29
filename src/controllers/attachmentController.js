const messages = require('../utils/messages');

exports.upload = (req, res) => {
  const files = req.files.map(file => ({
    is_visible: true,
    name: file.originalname,
    title: file.originalname.split('.')[0],
    alt_name: file.originalname.split('.')[0],
    url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
    uid: Date.now() + Math.floor(Math.random() * 1000)
  }));

  res.status(200).json({
    status: 'Success',
    message: messages.ATTACHMENT_ADDED_SUCCESS || 'Data added successfully.',
    data: files
  });
}; 