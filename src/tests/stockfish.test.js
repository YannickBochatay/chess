import { expect, test, beforeEach } from 'vitest'
import { Stockfish } from '../stockfish.js'

const stockfish = new Stockfish(new Worker('../../lib/stockfish/stockfish-19-lite-single.js'));

beforeEach(async() => {
  await stockfish.init()
})

test('stockfish should give best first move', async() => {
  const move = await stockfish.getBestMove()
  expect(move.score).toBeDefined()
  expect(move.score.type).toBeDefined()
  expect(move.score.value).toBeDefined()
  expect(move.move).toBeDefined()
})

test('stockfish should give best first moves', async() => {
  const moves = await stockfish.getBestMoves()
  expect(moves.length).toBe(5)
  expect(moves.findIndex(move => move.move === "e2e4")).toBeGreaterThanOrEqual(0)
})

test('stockfish should give n best first moves', async() => {
  const moves = await stockfish.getBestMoves(10)
  expect(moves.length).toBe(10)
  expect(moves.findIndex(move => move.move === "e2e4")).toBeGreaterThanOrEqual(0)
})

test('stockfish eval first move', async() => {
  const score = await stockfish.evalMove("e2e4")
  expect(score.type).toBeDefined()
  expect(score.value).toBeGreaterThan(0)
})

test('stockfish should give best first black moves', async() => {
  stockfish.setPosition(["e2e4"])
  const moves = await stockfish.getBestMoves()
  expect(moves.findIndex(move => move.move === "e7e5")).toBeGreaterThanOrEqual(0)
  expect(moves.every(move => move.score.value < 0)).toBe(true)
})

test('stockfish should recognize fool\'s mate', async() => {
  stockfish.setPosition(["f2f3", "e7e5"])
  const score = await stockfish.evalMove("g2g4")
  expect(score.type).toBe("mate")
  expect(score.value).toBe(-1)
})

test('stockfish should recognize fool\'s mate', async() => {
  stockfish.setPosition(["f2f3", "e7e5", "g2g4"])
  const move = await stockfish.getBestMove()
  expect(move.score.type).toBe("mate")
  expect(move.score.value).toBe(1)
})