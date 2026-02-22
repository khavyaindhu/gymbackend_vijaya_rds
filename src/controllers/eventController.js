import Event from "../models/Event.model.js";

export const createEvent = async (req, res) => {
  res.status(201).json({
    message: "Event created",
    data: req.body,
  });
};

export const getEvents = async (req, res) => {
  res.json({
    message: "All events",
    data: [],
  });
};

export const getEventById = async (req, res) => {
  res.json({
    message: "Event fetched",
    id: req.params.id,
  });
};

export const updateEvent = async (req, res) => {
  res.json({
    message: "Event updated",
    id: req.params.id,
  });
};

export const deleteEvent = async (req, res) => {
  res.json({
    message: "Event deleted",
    id: req.params.id,
  });
};