const prisma = require('../config/database');

// Get all users (excluding current user)
const getUsers = async (req, res) => {
  try {
    // req.user comes from authenticate middleware
    const currentUserId = req.user.id;
    
    // Get all users except the current user
    const users = await prisma.user.findMany({
      where: {
        id: {
          not: currentUserId  // Exclude current user
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        // Don't send passwordHash
      },
      orderBy: {
        name: 'asc'  // Sort alphabetically
      }
    });
    
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Error fetching users' });
  }
};

// Get single user by ID (optional - useful for profiles)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Error fetching user' });
  }
};

module.exports = { 
  getUsers, 
  getUserById 
};