const router = require('express').Router();

const User = require('../model/userModel');

// Get All Users
router.get('/', async(request, response) => {
    try {
        const users = await User.find();
        response.status(200).json(users);
    } catch (error) {
        response.status(500).json({
            message: "Unable to Retrieve Users.",
            error: error.message
        })
    };
});

// Update User Details
router.put('/update/:id', async (request, response) => {
    try {
        const user = await User.findById(request.params.id);
        if (!user) {
            return response.status(404).json({
                message: 'User not found.',
                success: false
            });
        }

        const { email, name, password } = request.body;

        user.email = email;
        user.name = name;
        user.password = password;

        await user.save();

        response.status(200).json({
            message: 'User Updated Successfully.',
            success: true,
            user: user
        });
    } catch (error) {
        response.status(500).json({
            message: 'Unable to Update User.',
            success: false
        });
    }
});

// Delete User by Id
router.delete('/delete/:id', async (request, response) => {
    try {
        await User.findByIdAndDelete(request.params.id);
        response.status(200).json({
            message: "User Deleted Successfully.",
            success: true
        });
    } catch (error) {
        response.status(500).json({
            message: 'Unable to Delete User.',
            error: error.message
        });
    }
});

// ! Auth Functionalities

// Sign Up New User
router.post('/create', async (request, response) => {
    try {
        const { email, name, password } = request.body;

        if (!email || !name || !password) {
            return response.status(400).json({
                message: 'Email, username, and password are required.',
                success: false,
            });
        }

        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return response.status(409).json({
                message: 'User with this email already exists.',
                success: false,
            });
        }

        const newUser = new User({
            email: email,
            name: name,
            password: password,
        });

        await newUser.save();
            return response.status(201).json({
            message: 'User Created Successfully.',
            success: true,
            user: {
                id: newUser._id,
                email: newUser.email,
                name: newUser.name,
            },
        });
    } catch (error) {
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
        const { email, password } = request.body;

        const user = await User.findOne({
            $or: [{ email: email }, { name: email }],
        });

        if (!user) {
            return response.status(404).json({
                message: 'User not found.',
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
                },
            });
        } else {
            return response.status(401).json({
                message: 'Invalid email/username or password.',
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
// Get Name and Email Only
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