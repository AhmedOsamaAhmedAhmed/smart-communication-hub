const prisma = require('../config/database');

/**
 *  @method  GET
 *  @route   ~/api/users
 *  @desc    Get all users except the currently authenticated user
 *  @access  private (requires authentication)
 */
const getUsers = async (req, res) => {
  try {
    const currentUserId = req.user.id;

    const users = await prisma.user.findMany({
      where: {
        id: { not: currentUserId }
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      },
      orderBy: { name: 'asc' }
    });

    res.status(200).json(users);
  } catch (error) {
    console.error('❌ Get users error:', error);
    res.status(500).json({ error: 'Error fetching users' });
  }
};

/**
 *  @method  GET
 *  @route   ~/api/users/:id
 *  @desc    Get a single user by ID
 *  @access  private (requires authentication)
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('❌ Get user error:', error);
    res.status(500).json({ error: 'Error fetching user' });
  }
};

module.exports = { 
  getUsers, 
  getUserById 
};