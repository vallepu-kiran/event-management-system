const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Attendee = sequelize.define('Attendee', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  event_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Events',
      key: 'id'
    },
    validate: {
      notNull: {
        msg: 'Event ID is required'
      }
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Attendee name is required'
      },
      len: {
        args: [1, 255],
        msg: 'Name must be between 1 and 255 characters'
      }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Email is required'
      },
      isEmail: {
        msg: 'Must be a valid email address'
      },
      len: {
        args: [5, 255],
        msg: 'Email must be between 5 and 255 characters'
      }
    }
  },
  registration_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  indexes: [
    {
      unique: true,
      fields: ['event_id', 'email'],
      name: 'unique_event_email'
    },
    {
      fields: ['event_id']
    },
    {
      fields: ['email']
    },
    {
      fields: ['registration_time']
    }
  ]
});

// Class method to check if email is already registered for an event
Attendee.isEmailRegistered = async function(eventId, email) {
  const existingAttendee = await this.findOne({
    where: {
      event_id: eventId,
      email: email.toLowerCase()
    }
  });
  return !!existingAttendee;
};

// Class method to get attendee count for an event
Attendee.getEventAttendeeCount = async function(eventId) {
  return await this.count({
    where: {
      event_id: eventId
    }
  });
};

// Hook to normalize email before saving
Attendee.addHook('beforeValidate', (attendee) => {
  if (attendee.email) {
    attendee.email = attendee.email.toLowerCase().trim();
  }
  if (attendee.name) {
    attendee.name = attendee.name.trim();
  }
});

module.exports = Attendee;