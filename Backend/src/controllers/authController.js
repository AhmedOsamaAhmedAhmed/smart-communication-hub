const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { generateToken } = require('../config/jwt');


/**
 *  @method  POST
 *  @route   /api/auth/register
 *  @desc    Register a new user (validate input, hash password, save to DB, return JWT)
 *  @access  Public
 */

const register = async (req, res) => {
  try {
    console.log('📝 Registration request received:', { body: req.body });
    
    const { name, email, password } = req.body;
    
    // Validation
    if (!name || !email || !password) {
      console.log('❌ Validation failed: Missing fields');
      return res.status(400).json({ error: 'All fields required' });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('❌ Validation failed: Invalid email');
      return res.status(400).json({ error: 'Invalid email format' });
    }
    
    // Validate password length
    if (password.length < 6) {
      console.log('❌ Validation failed: Password too short');
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    // Check if user exists
    console.log('🔍 Checking if user exists...');
    const existingUser = await prisma.user.findUnique({ where: { email } });
    
    if (existingUser) {
      console.log('❌ User already exists');
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Hash password
    console.log('🔐 Hashing password...');
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Create user
    console.log('👤 Creating user...');
    const user = await prisma.user.create({
      data: { name, email, passwordHash }
    });
    
    console.log('✅ User created:', { id: user.id, email: user.email });
    
    // Generate token
    const token = generateToken({ id: user.id, email: user.email });
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    
    // Database connection error
    if (error.code === 'P1001') {
      return res.status(500).json({ error: 'Database connection failed' });
    }
    
    // Unique constraint violation
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    res.status(500).json({ 
      error: 'Registration failed',
      message: error.message 
    });
  }
};

/**
 *  @method  POST
 *  @route   /api/auth/login
 *  @desc    Authenticate user (validate credentials, compare password, return JWT)
 *  @access  Public
 */

const login = async (req, res) => {
  try {
    console.log('🔑 Login request received:', { email: req.body.email });
    
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    
    // Find user
    console.log('🔍 Finding user...');
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Verify password
    console.log('🔐 Verifying password...');
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    
    if (!validPassword) {
      console.log('❌ Invalid password');
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate token
    const token = generateToken({ id: user.id, email: user.email });
    
    console.log('✅ Login successful');
    
    res.json({
      message: 'Login successful',
      token,
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      error: 'Login failed',
      message: error.message 
    });
  }
};








/**
 *  @method  POST
 *  @route   /api/auth/logout
 *  @desc    Log out user by clearing authentication cookie (JWT)
 *  @access  Private
 */

const logout = async (req, res) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('❌ Logout error:', error);
    res.status(500).json({ error: error.message });
  }
};


/**
 *  @method  GET
 *  @route   /api/auth/me
 *  @desc    Get currently authenticated user's profile data
 *  @access  Private (requires valid JWT)
 */

const getMe = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('❌ Get me error:', error);
    res.status(500).json({ error: 'Error fetching user data' });
  }
};

module.exports = { 
  register, 
  login, 
  logout,
  getMe
};