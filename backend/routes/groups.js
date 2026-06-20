import express from 'express';
import Group from '../models/Group.js';
import User from '../models/User.js';
import { protect, isGroupMember } from '../middleware/auth.js';

const router = express.Router();

// Helper to generate a unique invite code
const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// @desc    Get all groups the logged-in user belongs to
// @route   GET /api/groups
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const groups = await Group.find({
      $or: [{ admin: req.user._id }, { members: req.user._id }],
    }).populate('admin', 'name email').populate('members', 'name email');
    res.json(groups);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving groups' });
  }
});

// @desc    Create a new group
// @route   POST /api/groups
// @access  Private
router.post('/', protect, async (req, res) => {
  const { groupName, description } = req.body;

  try {
    if (!groupName) {
      return res.status(400).json({ message: 'Group name is required' });
    }

    // Ensure generated invite code is unique
    let inviteCode = generateInviteCode();
    let codeExists = await Group.findOne({ inviteCode });
    while (codeExists) {
      inviteCode = generateInviteCode();
      codeExists = await Group.findOne({ inviteCode });
    }

    const group = await Group.create({
      groupName,
      description,
      admin: req.user._id,
      members: [req.user._id], // Admin is also a member
      inviteCode,
    });

    // Add group to User's groups array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { groups: group._id },
    });

    const populatedGroup = await Group.findById(group._id)
      .populate('admin', 'name email')
      .populate('members', 'name email');

    res.status(201).json(populatedGroup);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating group' });
  }
});

// @desc    Get details of a single group
// @route   GET /api/groups/:groupId
// @access  Private (Group Member Only)
router.get('/:groupId', protect, isGroupMember, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('admin', 'name email')
      .populate('members', 'name email');
    res.json(group);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving group details' });
  }
});

// @desc    Join a group using invite code
// @route   POST /api/groups/join
// @access  Private
router.post('/join', protect, async (req, res) => {
  const { inviteCode } = req.body;

  try {
    if (!inviteCode) {
      return res.status(400).json({ message: 'Invite code is required' });
    }

    const group = await Group.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!group) {
      return res.status(404).json({ message: 'Invalid invite code: Group not found' });
    }

    // Check if user is already a member
    if (group.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already a member of this group' });
    }

    // Add user to Group members and update User's groups array
    group.members.push(req.user._id);
    await group.save();

    await User.findByIdAndUpdate(req.user._id, {
      $push: { groups: group._id },
    });

    const populatedGroup = await Group.findById(group._id)
      .populate('admin', 'name email')
      .populate('members', 'name email');

    res.json(populatedGroup);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error joining group' });
  }
});

// @desc    Leave a group
// @route   POST /api/groups/:groupId/leave
// @access  Private (Group Member Only)
router.post('/:groupId/leave', protect, isGroupMember, async (req, res) => {
  try {
    const group = req.group;

    // Admin cannot leave if they are the only admin and there are other members
    if (group.admin.toString() === req.user._id.toString()) {
      if (group.members.length > 1) {
        return res.status(400).json({
          message: 'As Group Admin, you cannot leave unless you assign another admin or delete the group',
        });
      }
    }

    // Remove user from Group members and User groups
    group.members = group.members.filter((m) => m.toString() !== req.user._id.toString());
    
    // If no members left, delete the group entirely
    if (group.members.length === 0) {
      await Group.findByIdAndDelete(group._id);
    } else {
      await group.save();
    }

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { groups: group._id },
    });

    res.json({ message: 'Successfully left the group' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error leaving group' });
  }
});

// @desc    Remove a member from a group (Admin only)
// @route   DELETE /api/groups/:groupId/members/:userId
// @access  Private (Group Admin Only)
router.delete('/:groupId/members/:userId', protect, isGroupMember, async (req, res) => {
  try {
    const group = req.group;
    const { userId } = req.params;

    // Check if current user is admin
    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied: Only Group Admins can remove members' });
    }

    // Admin cannot remove themselves
    if (group.admin.toString() === userId) {
      return res.status(400).json({ message: 'Admin cannot be removed from the group' });
    }

    // Remove user from group members
    group.members = group.members.filter((m) => m.toString() !== userId);
    await group.save();

    // Remove group from the user's groups list
    await User.findByIdAndUpdate(userId, {
      $pull: { groups: group._id },
    });

    res.json({ message: 'Member successfully removed', members: group.members });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error removing member' });
  }
});

export default router;
