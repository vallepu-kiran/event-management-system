const { DataTypes } = require('sequelize');
const moment = require('moment-timezone');
const sequelize = require('../config/database');

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Event name is required'
      },
      len: {
        args: [1, 255],
        msg: 'Event name must be between 1 and 255 characters'
      }
    }
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Event location is required'
      },
      len: {
        args: [1, 500],
        msg: 'Location must be between 1 and 500 characters'
      }
    }
  },
  start_time: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: {
        msg: 'Start time must be a valid date'
      },
      notNull: {
        msg: 'Start time is required'
      }
    }
  },
  end_time: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: {
        msg: 'End time must be a valid date'
      },
      notNull: {
        msg: 'End time is required'
      },
      isAfterStartTime(value) {
        if (this.start_time && value <= this.start_time) {
          throw new Error('End time must be after start time');
        }
      }
    }
  },
  max_capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: {
        msg: 'Max capacity must be an integer'
      },
      min: {
        args: [1],
        msg: 'Max capacity must be at least 1'
      }
    }
  },
  timezone: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata',
    validate: {
      isValidTimezone(value) {
        if (!moment.tz.names().includes(value)) {
          throw new Error('Invalid timezone');
        }
      }
    }
  }
}, {
  hooks: {
    beforeValidate: (event) => {
      // Ensure dates are stored in UTC but can be converted to event timezone
      if (event.start_time) {
        event.start_time = moment.tz(event.start_time, event.timezone).utc().toDate();
      }
      if (event.end_time) {
        event.end_time = moment.tz(event.end_time, event.timezone).utc().toDate();
      }
    }
  },
  indexes: [
    {
      fields: ['start_time']
    },
    {
      fields: ['end_time']
    }
  ]
});

// Instance methods for timezone conversion
Event.prototype.getLocalStartTime = function(timezone = this.timezone) {
  return moment.utc(this.start_time).tz(timezone);
};

Event.prototype.getLocalEndTime = function(timezone = this.timezone) {
  return moment.utc(this.end_time).tz(timezone);
};

Event.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  
  // Convert UTC dates to event timezone for API response
  values.start_time = this.getLocalStartTime().format();
  values.end_time = this.getLocalEndTime().format();
  
  return values;
};

module.exports = Event;