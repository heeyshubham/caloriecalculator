'use client'
import { useState } from 'react'

export default function BodyGoalCalculator() {
  const [goalMode, setGoalMode] = useState('fatloss') // fatloss or musclegain
  const [gender, setGender] = useState('male')
  const [age, setAge] = useState(0)
  const [weight, setWeight] = useState(0)
  const [height, setHeight] = useState(0)
  const [activity, setActivity] = useState(1.2)

  // Fat loss states
  const [goalType, setGoalType] = useState('weekly')
  const [weeklyLoss, setWeeklyLoss] = useState(0.5)
  const [goalWeightLoss, setGoalWeightLoss] = useState(0)
  const [goalWeeks, setGoalWeeks] = useState(0)

  // Muscle gain states
  const [weeklyGain, setWeeklyGain] = useState(0.25)

  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [warning, setWarning] = useState('')

  const calculate = () => {
    setError('')
    setWarning('')
    if (age <= 0 || weight <= 0 || height <= 0) {
      setError('Please enter valid Age, Weight, and Height.')
      return
    }

    if (goalMode === 'fatloss' && goalType === 'custom' && (goalWeightLoss <= 0 || goalWeeks <= 0)) {
      setError('Please enter valid goal weight loss and duration.')
      return
    }

    let BMR =
      gender === 'male'
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161

    let TDEE = BMR * activity

    let dailyChange = 0
    let targetCalories = TDEE

    if (goalMode === 'fatloss') {
      if (goalType === 'weekly') {
        dailyChange = (weeklyLoss * 7700) / 7 // deficit
      } else if (goalType === 'custom') {
        dailyChange = (goalWeightLoss * 7700) / (goalWeeks * 7)
      }

      if (dailyChange > 1200) {
        setWarning(
          '⚠️ Warning: Your daily calorie deficit is very high. Consider lowering your weekly goal or increasing duration.'
        )
      }

      targetCalories = TDEE - dailyChange

      // Set minimum safe intake
      if ((gender === 'male' && targetCalories < 1500) || (gender === 'female' && targetCalories < 1200)) {
        targetCalories = gender === 'male' ? 1500 : 1200
      }

    } else if (goalMode === 'musclegain') {
      // 1 kg of muscle ~ 7700 kcal, but efficiency is lower (we use ~5000 kcal surplus estimate)
      dailyChange = (weeklyGain * 5000) / 7 // surplus

      if (dailyChange > 500) {
        setWarning('⚠️ High surplus may lead to excess fat gain along with muscle.')
      }

      targetCalories = TDEE + dailyChange
    }

    setResult({
      BMR: BMR.toFixed(2),
      TDEE: TDEE.toFixed(2),
      dailyChange: dailyChange.toFixed(2),
      targetCalories: targetCalories.toFixed(2)
    })
  }

  const handleNumberInput = (e, setter) => {
    const value = Number(e.target.value)
    setter(value >= 0 ? value : 0)
  }

  return (
    <div className="max-w-xl mx-auto p-4 space-y-4 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-center">Body Goal Calculator</h1>

      {/* Goal Mode Switch */}
      <div className="flex justify-center space-x-4">
        <button
          className={`py-2 px-4 rounded ${goalMode === 'fatloss' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setGoalMode('fatloss')}
        >
          Fat Loss
        </button>
        <button
          className={`py-2 px-4 rounded ${goalMode === 'musclegain' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setGoalMode('musclegain')}
        >
          Muscle Gain
        </button>
      </div>

      {/* Common Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col">
          Gender:
          <select className="p-2 border rounded" value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </label>

        <label className="flex flex-col">
          Age:
          <input
            type="number"
            className="p-2 border rounded"
            value={age === 0 ? '' : age}
            min={0}
            onChange={(e) => handleNumberInput(e, setAge)}
          />
        </label>

        <label className="flex flex-col">
          Weight (kg):
          <input
            type="number"
            className="p-2 border rounded"
            value={weight === 0 ? '' : weight}
            min={0}
            onChange={(e) => handleNumberInput(e, setWeight)}
          />
        </label>

        <label className="flex flex-col">
          Height (cm):
          <input
            type="number"
            className="p-2 border rounded"
            value={height === 0 ? '' : height}
            min={0}
            onChange={(e) => handleNumberInput(e, setHeight)}
          />
        </label>

        <label className="flex flex-col col-span-2">
          Activity Level:
          <select className="p-2 border rounded" value={activity} onChange={(e) => setActivity(Number(e.target.value))}>
            <option value={1.2}>Sedentary (little to no exercise)</option>
            <option value={1.375}>Lightly active (1–3 days/week)</option>
            <option value={1.55}>Moderately active (3–5 days/week)</option>
            <option value={1.725}>Very active (6–7 days/week)</option>
            <option value={1.9}>Super active (intense training)</option>
          </select>
        </label>

        {/* Goal-specific Inputs */}
        {goalMode === 'fatloss' && (
          <>
            <label className="flex items-center col-span-1">
              <input
                type="radio"
                className="mr-2"
                checked={goalType === 'weekly'}
                onChange={() => setGoalType('weekly')}
              />
              Weekly Fat Loss Goal
            </label>
            <label className="flex items-center col-span-1">
              <input
                type="radio"
                className="mr-2"
                checked={goalType === 'custom'}
                onChange={() => setGoalType('custom')}
              />
              Total Fat Loss in Weeks
            </label>

            {goalType === 'weekly' && (
              <label className="flex flex-col col-span-2">
                Weekly Fat Loss (kg):
                <select
                  className="p-2 border rounded"
                  value={weeklyLoss}
                  onChange={(e) => setWeeklyLoss(Number(e.target.value))}
                >
                  <option value={0.25}>0.25 kg/week</option>
                  <option value={0.5}>0.5 kg/week</option>
                  <option value={1.0}>1 kg/week</option>
                </select>
              </label>
            )}

            {goalType === 'custom' && (
              <>
                <label className="flex flex-col">
                  Weight you want to lose (kg):
                  <input
                    type="number"
                    className="p-2 border rounded"
                    value={goalWeightLoss === 0 ? '' : goalWeightLoss}
                    min={0}
                    onChange={(e) => handleNumberInput(e, setGoalWeightLoss)}
                  />
                </label>
                <label className="flex flex-col">
                  In how many weeks:
                  <input
                    type="number"
                    className="p-2 border rounded"
                    value={goalWeeks === 0 ? '' : goalWeeks}
                    min={0}
                    onChange={(e) => handleNumberInput(e, setGoalWeeks)}
                  />
                </label>
              </>
            )}
          </>
        )}

        {goalMode === 'musclegain' && (
          <label className="flex flex-col col-span-2">
            Weekly Muscle Gain Goal (kg):
            <select
              className="p-2 border rounded"
              value={weeklyGain}
              onChange={(e) => setWeeklyGain(Number(e.target.value))}
            >
              <option value={0.125}>0.125 kg/week (slow & lean)</option>
              <option value={0.25}>0.25 kg/week (moderate)</option>
              <option value={0.5}>0.5 kg/week (aggressive)</option>
            </select>
          </label>
        )}
      </div>

      <button
        className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
        onClick={calculate}
      >
        Calculate
      </button>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 mt-4 rounded">{error}</div>
      )}

      {warning && (
        <div className="bg-yellow-100 text-yellow-800 p-3 mt-4 rounded">{warning}</div>
      )}

      {result && (
        <div className="bg-gray-100 p-4 rounded mt-4">
          <p><strong>BMR:</strong> {result.BMR} kcal/day</p>
          <p><strong>TDEE:</strong> {result.TDEE} kcal/day</p>
          <p>
            <strong>{goalMode === 'fatloss' ? 'Daily Calorie Deficit:' : 'Daily Calorie Surplus:'}</strong> {result.dailyChange} kcal
          </p>
          <p><strong>Target Calories:</strong> {result.targetCalories} kcal/day</p>
        </div>
      )}
    </div>
  )
}
