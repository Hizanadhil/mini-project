import express from 'express'
import Project from '../models/Project.js'

const router = express.Router()

router.get('/', async (_req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 })
  res.json(projects)
})

router.post('/', async (req, res) => {
  const payload = {
    projectName: String(req.body?.projectName || '').trim(),
    client: String(req.body?.client || '').trim(),
    startDate: req.body?.startDate,
    deadline: req.body?.deadline,
    budget: Number(req.body?.budget || 0),
    expenses: Number(req.body?.expenses || 0),
    completionPercent: Number(req.body?.completionPercent || 0),
    status: req.body?.status || 'Pending',
  }

  if (!payload.projectName || !payload.client || !payload.startDate || !payload.deadline) {
    res.status(400).json({ message: 'Project name, client, start date, and deadline are required.' })
    return
  }

  const project = await Project.create(payload)
  res.status(201).json(project)
})

router.get('/:id', async (req, res) => {
  const project = await Project.findById(req.params.id)
  if (!project) {
    res.status(404).json({ message: 'Project not found.' })
    return
  }
  res.json(project)
})

router.put('/:id', async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })

  if (!project) {
    res.status(404).json({ message: 'Project not found.' })
    return
  }

  res.json(project)
})

router.delete('/:id', async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id)

  if (!project) {
    res.status(404).json({ message: 'Project not found.' })
    return
  }

  res.json({ ok: true })
})

export default router
