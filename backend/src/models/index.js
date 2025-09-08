const Event = require('./Event');
const Attendee = require('./Attendee');

// Define associations
Event.hasMany(Attendee, {
  foreignKey: 'event_id',
  as: 'attendees',
  onDelete: 'CASCADE'
});

Attendee.belongsTo(Event, {
  foreignKey: 'event_id',
  as: 'event'
});

module.exports = {
  Event,
  Attendee
};