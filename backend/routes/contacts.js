import express from 'express';
import Contact from '../models/Contact.js';
import { protect, isGroupMember } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

// @desc    Get all contacts for a group
// @route   GET /api/groups/:groupId/contacts
// @access  Private (Group Member Only)
router.get('/', protect, isGroupMember, async (req, res) => {
  try {
    const contacts = await Contact.find({ groupId: req.params.groupId }).sort({ name: 1 });
    res.json(contacts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving contacts' });
  }
});

// @desc    Add a contact to a group
// @route   POST /api/groups/:groupId/contacts
// @access  Private (Group Member Only)
router.post('/', protect, isGroupMember, async (req, res) => {
  const { name, phone, email, description } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ message: 'Contact name is required' });
    }

    const contact = await Contact.create({
      groupId: req.params.groupId,
      name,
      phone,
      email,
      description,
    });

    res.status(201).json(contact);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding contact' });
  }
});

// @desc    Delete a contact from a group
// @route   DELETE /api/groups/:groupId/contacts/:contactId
// @access  Private (Group Member Only)
router.delete('/:contactId', protect, isGroupMember, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.contactId);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    if (contact.groupId.toString() !== req.params.groupId) {
      return res.status(400).json({ message: 'Contact does not belong to this group' });
    }

    await Contact.findByIdAndDelete(req.params.contactId);
    res.json({ message: 'Contact successfully deleted', contactId: req.params.contactId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting contact' });
  }
});

export default router;
