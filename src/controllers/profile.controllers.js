import { Profile } from '../models/profiles.models.js';
import User from '../models/user.models.js';
import bcrypt from 'bcryptjs';

export const createProfile = async (req, res) => {
    try {
        const userId = req.userID;

        // Check if profile already exists
        const existingProfile = await Profile.findOne({ userId });
        if (existingProfile) {
            return res.status(400).json({
                success: false,
                message: 'Profile already exists. Use update endpoint instead.'
            });
        }

        const {
            firstName,
            lastName,
            gender,
            role,
            phoneNumber,
            age,
            education,
            bio,
            profilePicture,
            } = req.body;

        // Validate required fields
        if (!firstName || !lastName || !phoneNumber || !age) {
            return res.status(400).json({
                success: false,
                message: 'First name, last name, phone number, and age are required'
            });
        }

        // Validate age
        if (age < 1 || age > 150) {
            return res.status(400).json({
                success: false,
                message: 'Age must be between 1 and 150'
            });
        }

        // Validate education for students
        if (role === 'Student' && !education) {
            return res.status(400).json({
                success: false,
                message: 'Education is required for students'
            });
        }

        const profile = await Profile.create({
            userId,
            firstName,
            lastName,
            gender,
            role: role || 'Student',
            phoneNumber,
            age,
            education,
            bio,
            profilePicture,
        });

        return res.status(201).json({
            success: true,
            message: 'Profile created successfully',
            data: profile
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error creating profile',
            error: error.message
        });
    }
};

export const getProfile = async (req, res) => {
    try {
        const userId = req.userID;

        const profile = await Profile.findOne({ userId }).populate('userId', 'name email isEmailVerified');

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        // Get user details
        const user = await User.findById(userId).select('-password');

        return res.status(200).json({
            success: true,
            data: {
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    isEmailVerified: user.isEmailVerified,
                    createdAt: user.createdAt
                },
                profile: {
                    _id: profile._id,
                    firstName: profile.firstName,
                    lastName: profile.lastName,
                    gender: profile.gender,
                    role: profile.role,
                    phoneNumber: profile.phoneNumber,
                    age: profile.age,
                    education: profile.education,
                    bio: profile.bio,
                    profilePicture: profile.profilePicture,
                    address: profile.address,
                    createdAt: profile.createdAt,
                    updatedAt: profile.updatedAt
                }
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const userId = req.userID;

        const profile = await Profile.findOne({ userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found. Create a profile first.'
            });
        }

        const {
            firstName,
            lastName,
            gender,
            role,
            phoneNumber,
            age,
            education,
            bio,
            profilePicture,
            address
        } = req.body;

        // Validate age if provided
        if (age !== undefined && (age < 1 || age > 150)) {
            return res.status(400).json({
                success: false,
                message: 'Age must be between 1 and 150'
            });
        }

        // Validate education for students
        const newRole = role || profile.role;
        if (newRole === 'Student' && !education && !profile.education) {
            return res.status(400).json({
                success: false,
                message: 'Education is required for students'
            });
        }

        // Update fields
        if (firstName) profile.firstName = firstName;
        if (lastName) profile.lastName = lastName;
        if (gender) profile.gender = gender;
        if (role) profile.role = role;
        if (phoneNumber) profile.phoneNumber = phoneNumber;
        if (age) profile.age = age;
        if (education !== undefined) profile.education = education;
        if (bio !== undefined) profile.bio = bio;
        if (profilePicture !== undefined) profile.profilePicture = profilePicture;

        await profile.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: profile
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error updating profile',
            error: error.message
        });
    }
};

// @desc    Change password from profile page
// @route   PUT /api/profile/change-password
// @access  Private
export const changePassword = async (req, res) => {
    try {
        const userId = req.userID;
        const { currentPassword, newPassword, confirmPassword } = req.body;

        // Validate required fields
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password, new password, and confirm password are required'
            });
        }

        // Check if new passwords match
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password and confirm password do not match'
            });
        }

        // Validate new password length
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters long'
            });
        }

        // Check if new password is same as current
        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from current password'
            });
        }

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error changing password',
            error: error.message
        });
    }
};

export const deleteProfile = async (req, res) => {
    try {
        const userId = req.userID;

        const profile = await Profile.findOneAndDelete({ userId });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error deleting profile',
            error: error.message
        });
    }
};

export const checkProfileExists = async (req, res) => {
    try {
        const userId = req.userID;

        const profile = await Profile.findOne({ userId });

        return res.status(200).json({
            success: true,
            exists: !!profile,
            message: profile ? 'Profile exists' : 'Profile does not exist'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error checking profile',
            error: error.message
        });
    }
};
