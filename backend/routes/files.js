import express from 'express';
import path from 'path';
import fs from 'fs';
import File from '../models/File.js';
import upload from '../middleware/upload.js';
import { protect, isGroupMember } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

// @desc    Get all files for a group
// @route   GET /api/groups/:groupId/files
// @access  Private (Group Member Only)
router.get('/', protect, isGroupMember, async (req, res) => {
  try {
    const files = await File.find({ groupId: req.params.groupId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving files' });
  }
});

// @desc    Upload a file to a group
// @route   POST /api/groups/:groupId/files
// @access  Private (Group Member Only)
router.post('/', protect, isGroupMember, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { category } = req.body;

    const file = await File.create({
      groupId: req.params.groupId,
      uploadedBy: req.user._id,
      fileName: req.file.originalname,
      fileUrl: req.file.path, // Store local path for private serving
      fileType: req.file.mimetype,
      category: category || 'Other',
    });

    const populatedFile = await File.findById(file._id).populate('uploadedBy', 'name email');

    res.status(201).json(populatedFile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error uploading file' });
  }
});

// @desc    Securely download/stream a group file
// @route   GET /api/groups/:groupId/files/download/:fileId
// @access  Private (Group Member Only)
router.get('/download/:fileId', protect, isGroupMember, async (req, res) => {
  try {
    const file = await File.findById(req.params.fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Verify file belongs to this group
    if (file.groupId.toString() !== req.params.groupId) {
      return res.status(400).json({ message: 'File does not belong to this group' });
    }

    const absolutePath = path.resolve(file.fileUrl);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ message: 'File not found on server storage' });
    }

    // Serve the file securely
    res.sendFile(absolutePath);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error downloading file' });
  }
});

// @desc    Delete a group file
// @route   DELETE /api/groups/:groupId/files/:fileId
// @access  Private (Group Member Only)
router.delete('/:fileId', protect, isGroupMember, async (req, res) => {
  try {
    const file = await File.findById(req.params.fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Verify file belongs to this group
    if (file.groupId.toString() !== req.params.groupId) {
      return res.status(400).json({ message: 'File does not belong to this group' });
    }

    // Delete file from disk
    const absolutePath = path.resolve(file.fileUrl);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    // Delete database record
    await File.findByIdAndDelete(req.params.fileId);

    res.json({ message: 'File successfully deleted', fileId: req.params.fileId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting file' });
  }
});

export default router;
