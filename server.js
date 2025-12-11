/*
I declare that the lab work here submitted is original
except for source material explicitly acknowledged, and that the same or closely related material has not been
previously submitted for another course.
I also acknowledge that I am aware of University policy and
regulations on honesty in academic work, and of the disciplinary
guidelines and procedures applicable to breaches of such
policy and regulations, as contained in the website. University Guideline on Academic Honesty:
https://www.cuhk.edu.hk/policy/academichonesty/
Student Name : <Lakindu Lehan Lithpura Muhandirumge>
Student ID : <1155179558>
Class/Section : <A>
Date : <11/12/2025>
*/
const express = require('express');
const app = express();
const mongoose = require('mongoose');

const cors = require('cors');
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect('mongodb://127.0.0.1:27017/assignment3');

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'Connection error:'));
db.once('open', function () {
  console.log("Connection is open...");

  // Problem 1: Database Schema
  const LocationSchema = mongoose.Schema({
    locId: {
      type: Number,
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: true
    },
    quota: {
      type: Number
    }
  });

  const EventSchema = mongoose.Schema({
    eventId: {
      type: Number,
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: true
    },
    loc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location'
    },
    quota: {
      type: Number
    }
  });
  const Event = mongoose.model("Event", EventSchema);
  const Location = mongoose.model("Location", LocationSchema);

  // Problem 3: POST create new event
  app.post('/ev', async (req, res) => {
    try {
      const { eventId, name, locId, quota } = req.body;

      const existingEvent = await Event.findOne({ eventId: eventId });
      if (existingEvent) {
        res.status(409).type('text/plain').send('Event ID already exists');
        return;
      }

      const location = await Location.findOne({ locId: locId });
      if (!location) {
        res.status(404).type('text/plain').send('Location not found');
        return;
      }

      if (location.quota < quota) {
        res.status(406).type('text/plain').send('Location quota insufficient');
        return;
      }

      // Create new event
      const newEvent = new Event({
        eventId: eventId,
        name: name,
        loc: location._id,
        quota: quota
      });

      await newEvent.save();
      res.status(201).type('text/plain').send(`http://localhost:3000/ev/${eventId}`);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  // Problem 5 Q1: GET all events
  app.get('/ev', async (req, res) => {
    try {
      const events = await Event.find({}).populate('loc');

      const output = events.map(event => {
        return `{
        "eventId": ${event.eventId},
      "name": "${event.name}",
      "loc": {
        "locId": ${event.loc.locId},
      "name": "${event.loc.name}"
  },
      "quota": ${event.quota}
}`;
      });

      res.status(200).type('text/plain').send(`[\n${output.join(',\n')}\n]`);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  // Problem 2: GET event by eventId
  app.get('/ev/:eventId', async (req, res) => {
    try {
      const eventId = parseInt(req.params.eventId);
      const event = await Event.findOne({ eventId: eventId }).populate('loc');

      if (!event) {
        res.status(404).type('text/plain').send('Event not found');
        return;
      }

      const output = `{
        "eventId": ${event.eventId},
      "name": "${event.name}",
      "loc": {
        "locId": ${event.loc.locId},
      "name": "${event.loc.name}"
  },
      "quota": ${event.quota}
}`;
      res.status(200).type('text/plain').send(output);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  // Problem 4: DELETE event by eventId
  app.delete('/ev/:eventId', async (req, res) => {
    try {
      const eventId = parseInt(req.params.eventId);
      const result = await Event.findOneAndDelete({ eventId: eventId });

      if (!result) {
        res.status(404).type('text/plain').send('Event not found');
        return;
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  // Problem 6: PUT update event
  app.put('/ev/:eventId', async (req, res) => {
    try {
      const eventId = parseInt(req.params.eventId);
      const { name, locId, quota } = req.body;
      const location = await Location.findOne({ locId: locId });
      if (!location) {
        res.status(404).type('text/plain').send('Location not found');
        return;
      }
      const updatedEvent = await Event.findOneAndUpdate(
        { eventId: eventId },
        { name: name, loc: location._id, quota: quota },
        { new: true }
      ).populate('loc');

      if (!updatedEvent) {
        res.status(404).type('text/plain').send('Event not found');
        return;
      }

      const output = `{
        "eventId": ${updatedEvent.eventId},
      "name": "${updatedEvent.name}",
      "loc": {
        "locId": ${updatedEvent.loc.locId},
      "name": "${updatedEvent.loc.name}"
  },
      "quota": ${updatedEvent.quota}
}`;

      res.status(200).type('text/plain').send(output);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  // Problem 5 Q3: GET all locations
  app.get('/lo', async (req, res) => {
    try {
      const locations = await Location.find({});
      const output = locations.map(location => {
        return `{
        "locId": ${location.locId},
      "name": "${location.name}",
      "quota": ${location.quota}
}`;
      });
      res.status(200).type('text/plain').send(`[\n${output.join(',\n')}\n]`);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });


  // Problem 5 Q2: GET location by name
  app.get('/lo/name/:name', async (req, res) => {
    try {
      const location = await Location.findOne({ name: req.params.name });

      if (!location) {
        res.status(404).type('text/plain').send('Location not found');
        return;
      }

      const output = `{
        "locId": ${location.locId},
      "name": "${location.name}",
      "quota": ${location.quota}
}`;

      res.status(200).type('text/plain').send(output);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  // Problem 5 Q4: GET events by location ID
  app.get('/ev/by_loc_id/:locId', async (req, res) => {
    try {
      const locId = parseInt(req.params.locId);
      const location = await Location.findOne({ locId: locId });

      if (!location) {
        res.status(200).type('text/plain').send('[]');
        return;
      }

      const events = await Event.find({ loc: location._id }).populate('loc');

      if (events.length === 0) {
        res.status(200).type('text/plain').send('[]');
        return;
      }

      const output = events.map(event => {
        return `{
        "eventId": ${event.eventId},
      "name": "${event.name}",
      "loc": {
        "locId": ${event.loc.locId},
      "name": "${event.loc.name}"
  },
      "quota": ${event.quota}
}`;
      });

      res.status(200).type('text/plain').send(`[\n${output.join(',\n')}\n]`);
    } catch (error) {
      res.status(500).type('text/plain').send('Server error');
    }
  });

  const server = app.listen(3000, () => {
    console.log('Server running on port 3000');
  });
});