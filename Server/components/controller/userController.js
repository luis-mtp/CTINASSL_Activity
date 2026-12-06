const router = require('express').Router();
const User = require('../model/userModel');

const DEFAULT_CATEGORIES = ['Accessories', 'Storage'];

// Get All Users
router.get('/', async (request, response) => {
    try {
        const users = await User.find();
        response.status(200).json(users);
    } catch (error) {
        response.status(500).json({
            message: 'Unable to Retrieve Users.',
            error: error.message,
        });
    }
});

// Update User's Custom Product Categories
router.put('/:userId/categories', async (request, response) => {
    try {
        const { userId } = request.params;
        const { categories } = request.body;

        if (!Array.isArray(categories) || categories.length === 0) {
            return response.status(400).json({
                success: false,
                message: 'At least one category is required.',
            });
        }

        const cleaned = [];
        const seen = new Set();
        for (const cat of categories) {
            const trimmed = String(cat || '').trim();
            if (trimmed && !seen.has(trimmed.toLowerCase())) {
                seen.add(trimmed.toLowerCase());
                cleaned.push(trimmed);
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { categories: cleaned },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            return response.status(404).json({
                success: false,
                message: 'User not found.',
            });
        }

        return response.status(200).json({
            success: true,
            message: 'Categories updated successfully.',
            categories: updatedUser.categories,
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            message: 'Unable to update categories.',
            error: error.message,
        });
    }
});
// ! UPDATE USER DETAILS
// Update User's Name
// Update User Details (Name)
router.put('/update/:id', async (request, response) => {
    try {
        const user = await User.findById(request.params.id);
        if (!user) {
            return response.status(404).json({
                message: 'User not found.',
                success: false,
            });
        }

        const trimmedName = (request.body.name || '').trim();
        if (!trimmedName) {
            return response.status(400).json({
                message: 'Display name cannot be empty.',
                success: false,
            });
        }

        user.name = trimmedName;
        await user.save();

        return response.status(200).json({
            message: 'Profile name updated successfully.',
            success: true,
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                categories:
                    user.categories?.length > 0
                        ? user.categories
                        : DEFAULT_CATEGORIES,
            },
        });
    } catch (error) {
        return response.status(500).json({
            message: 'Unable to update profile.',
            error: error.message,
            success: false,
        });
    }
});

// Update Password
router.put('/:id/password', async (request, response) => {
    try {
        const { currentPassword, newPassword } = request.body;

        if (!currentPassword || !newPassword) {
            return response.status(400).json({
                message: 'Current password and new password are required.',
                success: false,
            });
        }

        if (newPassword.length < 6) {
            return response.status(400).json({
                message: 'New password must be at least 6 characters long.',
                success: false,
            });
        }

        const user = await User.findById(request.params.id);
        if (!user) {
            return response.status(404).json({
                message: 'User not found.',
                success: false,
            });
        }

        if (user.password !== currentPassword) {
            return response.status(401).json({
                message: 'Current password is incorrect.',
                success: false,
            });
        }

        if (currentPassword === newPassword) {
            return response.status(400).json({
                message: 'New password must be different from your current password.',
                success: false,
            });
        }

        user.password = newPassword;
        await user.save();

        return response.status(200).json({
            message: 'Password updated successfully.',
            success: true,
        });
    } catch (error) {
        return response.status(500).json({
            message: 'Unable to update password.',
            error: error.message,
            success: false,
        });
    }
});

// Delete User by Id
router.delete('/delete/:id', async (request, response) => {
    try {
        await User.findByIdAndDelete(request.params.id);
        response.status(200).json({
            message: 'User Deleted Successfully.',
            success: true,
        });
    } catch (error) {
        response.status(500).json({
            message: 'Unable to Delete User.',
            error: error.message,
        });
    }
});

// ! Auth Functionalities

// Sign Up New User
router.post('/create', async (request, response) => {
    try {
        const email = (request.body.email || '').trim().toLowerCase();
        const name = (request.body.name || '').trim();
        const password = request.body.password || '';

        if (!email || !name || !password) {
            return response.status(400).json({
                message: 'Email, name, and password are required.',
                success: false,
            });
        }

        if (password.length < 6) {
            return response.status(400).json({
                message: 'Password must be at least 6 characters long.',
                success: false,
            });
        }

        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return response.status(409).json({
                message: 'An account with this email already exists.',
                success: false,
            });
        }

        const newUser = new User({
            email: email,
            name: name,
            password: password,
            categories: DEFAULT_CATEGORIES,
        });

        await newUser.save();

        return response.status(201).json({
            message: 'User Created Successfully.',
            success: true,
            user: {
                id: newUser._id,
                email: newUser.email,
                name: newUser.name,
                categories: newUser.categories,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return response.status(409).json({
                message: 'An account with this email already exists.',
                success: false,
            });
        }
        return response.status(500).json({
            message: 'Unable to Create User.',
            error: error.message,
            success: false,
        });
    }
});

// Login User
router.post('/login', async (request, response) => {
    try {
        const email = (request.body.email || '').trim().toLowerCase();
        const password = request.body.password || '';

        if (!email || !password) {
            return response.status(400).json({
                message: 'Please enter both email and password.',
                success: false,
            });
        }

        const user = await User.findOne({ email: email });

        if (!user) {
            return response.status(404).json({
                message: 'No account found with that email.',
                success: false,
            });
        }

        if (user.password === password) {
            return response.status(200).json({
                status: 'Login Successful',
                message: `Hello ${user.name}, you have successfully logged in!`,
                success: true,
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    categories:
                        user.categories?.length > 0
                            ? user.categories
                            : DEFAULT_CATEGORIES,
                },
            });
        } else {
            return response.status(401).json({
                message: 'Incorrect password.',
                success: false,
            });
        }
    } catch (error) {
        return response.status(500).json({
            message: 'Unable to Login.',
            success: false,
        });
    }
});

// ! Fetch Logged In User Details
router.get('/:id', async (request, response) => {
    try {
        const user = await User.findById(request.params.id).select('-password');
        if (!user) {
            return response.status(404).json({
                message: 'User not found.',
                success: false,
            });
        }

        return response.status(200).json({
            success: true,
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                categories:
                    user.categories?.length > 0
                        ? user.categories
                        : DEFAULT_CATEGORIES,
            },
        });
    } catch (error) {
        return response.status(500).json({
            message: 'Unable to retrieve user details.',
            error: error.message,
            success: false,
        });
    }
});

module.exports = router;