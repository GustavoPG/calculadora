import { useState } from 'react'
import './Calculator.css'

function calculate(a, b, operator) {
  switch (operator) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '×':
      return a * b
    case '÷':
      return b === 0 ? NaN : a / b
    default:
      return b
  }
}

function formatValue(value) {
  if (Number.isNaN(value)) return 'Error'
  return String(value).slice(0, 16)
}

function Calculator() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState(null)
  const [operator, setOperator] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  function inputDigit(digit) {
    if (waitingForOperand) {
      setDisplay(String(digit))
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? String(digit) : display + digit)
    }
  }

  function inputDecimal() {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  function clearAll() {
    setDisplay('0')
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }

  function toggleSign() {
    setDisplay(String(parseFloat(display) * -1))
  }

  function inputPercent() {
    setDisplay(String(parseFloat(display) / 100))
  }

  function handleOperator(nextOperator) {
    const inputValue = parseFloat(display)

    if (previousValue == null) {
      setPreviousValue(inputValue)
    } else if (operator && !waitingForOperand) {
      const result = calculate(previousValue, inputValue, operator)
      setDisplay(formatValue(result))
      setPreviousValue(result)
    }

    setWaitingForOperand(true)
    setOperator(nextOperator)
  }

  function handleEquals() {
    const inputValue = parseFloat(display)

    if (operator == null || previousValue == null) return

    const result = calculate(previousValue, inputValue, operator)
    setDisplay(formatValue(result))
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(true)
  }

  return (
    <div className="calculator">
      <div className="calculator-display">{display}</div>
      <div className="calculator-keypad">
        <button className="key key-function" onClick={clearAll}>
          {previousValue == null && display === '0' ? 'AC' : 'C'}
        </button>
        <button className="key key-function" onClick={toggleSign}>
          ±
        </button>
        <button className="key key-function" onClick={inputPercent}>
          %
        </button>
        <button className="key key-operator" onClick={() => handleOperator('÷')}>
          ÷
        </button>

        <button className="key" onClick={() => inputDigit(7)}>7</button>
        <button className="key" onClick={() => inputDigit(8)}>8</button>
        <button className="key" onClick={() => inputDigit(9)}>9</button>
        <button className="key key-operator" onClick={() => handleOperator('×')}>
          ×
        </button>

        <button className="key" onClick={() => inputDigit(4)}>4</button>
        <button className="key" onClick={() => inputDigit(5)}>5</button>
        <button className="key" onClick={() => inputDigit(6)}>6</button>
        <button className="key key-operator" onClick={() => handleOperator('-')}>
          −
        </button>

        <button className="key" onClick={() => inputDigit(1)}>1</button>
        <button className="key" onClick={() => inputDigit(2)}>2</button>
        <button className="key" onClick={() => inputDigit(3)}>3</button>
        <button className="key key-operator" onClick={() => handleOperator('+')}>
          +
        </button>

        <button className="key key-zero" onClick={() => inputDigit(0)}>
          0
        </button>
        <button className="key" onClick={inputDecimal}>.</button>
        <button className="key key-operator key-equals" onClick={handleEquals}>
          =
        </button>
      </div>
    </div>
  )
}

export default Calculator
