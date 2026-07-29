import { useState, useEffect, useCallback } from 'react'
import './Calculator.css'

function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) return NaN
  if (n > 170) return Infinity
  if (n === 0 || n === 1) return 1
  let res = 1
  for (let i = 2; i <= n; i++) res *= i
  return res
}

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
    case '^':
      return Math.pow(a, b)
    default:
      return b
  }
}

function formatValue(value) {
  if (Number.isNaN(value) || !Number.isFinite(value)) return 'Error'
  const str = String(parseFloat(value.toPrecision(12)))
  return str.length > 16 ? String(parseFloat(value.toPrecision(9))) : str
}

function formatDisplay(valStr) {
  if (valStr === 'Error' || valStr === 'NaN' || valStr === 'Infinity' || valStr === '-Infinity') {
    return valStr
  }
  if (valStr.includes('e')) return valStr

  const parts = valStr.split('.')
  let intPart = parts[0]
  const decPart = parts.length > 1 ? '.' + parts[1] : ''

  let isNegative = false
  if (intPart.startsWith('-')) {
    isNegative = true
    intPart = intPart.slice(1)
  }

  if (intPart === '') return (isNegative ? '-' : '') + decPart

  const parsed = Number(intPart)
  if (isNaN(parsed)) return valStr

  const formattedInt = parsed.toLocaleString('en-US')
  return (isNegative ? '-' : '') + formattedInt + decPart
}

function Calculator() {
  const [display, setDisplay] = useState('0')
  const [formula, setFormula] = useState('')
  const [previousValue, setPreviousValue] = useState(null)
  const [operator, setOperator] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  // Advanced features state
  const [memory, setMemory] = useState(0)
  const [angleUnit, setAngleUnit] = useState('DEG')
  const [isScientific, setIsScientific] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('calc_theme') || 'dark')
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('calc_history')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('calc_theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history))
  }, [history])

  const addHistory = useCallback((expr, res) => {
    setHistory((prev) => [{ id: Date.now(), expression: expr, result: res }, ...prev.slice(0, 49)])
  }, [])

  const clearHistory = () => setHistory([])

  const inputDigit = useCallback((digit) => {
    setDisplay((prev) => {
      if (waitingForOperand || prev === 'Error') {
        setWaitingForOperand(false)
        return String(digit)
      }
      return prev === '0' ? String(digit) : prev + digit
    })
  }, [waitingForOperand])

  const inputDecimal = useCallback(() => {
    setDisplay((prev) => {
      if (waitingForOperand || prev === 'Error') {
        setWaitingForOperand(false)
        return '0.'
      }
      if (!prev.includes('.')) {
        return prev + '.'
      }
      return prev
    })
  }, [waitingForOperand])

  const handleBackspace = useCallback(() => {
    setDisplay((prev) => {
      if (waitingForOperand || prev === 'Error' || prev === 'Infinity' || prev === '-Infinity') {
        return '0'
      }
      if (prev.length === 1 || (prev.length === 2 && prev.startsWith('-'))) {
        return '0'
      }
      return prev.slice(0, -1)
    })
  }, [waitingForOperand])

  const clearAll = useCallback(() => {
    setDisplay('0')
    setFormula('')
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }, [])

  const toggleSign = useCallback(() => {
    setDisplay((prev) => {
      if (prev === 'Error') return prev
      const val = parseFloat(prev)
      if (isNaN(val)) return '0'
      return String(val * -1)
    })
  }, [])

  const inputPercent = useCallback(() => {
    setDisplay((prev) => {
      if (prev === 'Error') return prev
      const val = parseFloat(prev)
      if (isNaN(val)) return '0'
      return formatValue(val / 100)
    })
  }, [])

  const handleOperator = useCallback((nextOperator) => {
    const inputValue = parseFloat(display)

    if (previousValue == null) {
      setPreviousValue(inputValue)
      setFormula(`${inputValue} ${nextOperator}`)
    } else if (operator && !waitingForOperand) {
      const result = calculate(previousValue, inputValue, operator)
      const formattedRes = formatValue(result)
      setDisplay(formattedRes)
      setPreviousValue(result)
      setFormula(`${formattedRes} ${nextOperator}`)
      addHistory(`${previousValue} ${operator} ${inputValue}`, formattedRes)
    } else {
      setFormula(`${previousValue} ${nextOperator}`)
    }

    setWaitingForOperand(true)
    setOperator(nextOperator)
  }, [display, previousValue, operator, waitingForOperand, addHistory])

  const handleEquals = useCallback(() => {
    const inputValue = parseFloat(display)

    if (operator == null || previousValue == null) return

    const result = calculate(previousValue, inputValue, operator)
    const formattedRes = formatValue(result)
    setFormula(`${previousValue} ${operator} ${inputValue} =`)
    setDisplay(formattedRes)
    addHistory(`${previousValue} ${operator} ${inputValue}`, formattedRes)

    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(true)
  }, [display, operator, previousValue, addHistory])

  const handleScientificSingle = useCallback((type) => {
    const val = parseFloat(display)
    if (isNaN(val) || display === 'Error') return

    let res = NaN
    let expr = ''

    const toRad = (deg) => (deg * Math.PI) / 180

    switch (type) {
      case 'sin':
        res = Math.sin(angleUnit === 'DEG' ? toRad(val) : val)
        expr = `sin(${val}${angleUnit === 'DEG' ? '°' : ''})`
        break
      case 'cos':
        res = Math.cos(angleUnit === 'DEG' ? toRad(val) : val)
        expr = `cos(${val}${angleUnit === 'DEG' ? '°' : ''})`
        break
      case 'tan':
        res = Math.tan(angleUnit === 'DEG' ? toRad(val) : val)
        expr = `tan(${val}${angleUnit === 'DEG' ? '°' : ''})`
        break
      case 'sqrt':
        res = val < 0 ? NaN : Math.sqrt(val)
        expr = `√(${val})`
        break
      case 'square':
        res = Math.pow(val, 2)
        expr = `sqr(${val})`
        break
      case 'reciprocal':
        res = val === 0 ? NaN : 1 / val
        expr = `1/(${val})`
        break
      case 'ln':
        res = val <= 0 ? NaN : Math.log(val)
        expr = `ln(${val})`
        break
      case 'log':
        res = val <= 0 ? NaN : Math.log10(val)
        expr = `log(${val})`
        break
      case 'factorial':
        res = factorial(val)
        expr = `${val}!`
        break
      case 'pi':
        res = Math.PI
        expr = 'π'
        break
      case 'e':
        res = Math.E
        expr = 'e'
        break
      default:
        return
    }

    const formattedRes = formatValue(res)
    setDisplay(formattedRes)
    if (expr !== 'π' && expr !== 'e') {
      setFormula(`${expr} =`)
      addHistory(expr, formattedRes)
    }
    setWaitingForOperand(true)
  }, [display, angleUnit, addHistory])

  const handleMemory = useCallback((action) => {
    const val = parseFloat(display) || 0
    switch (action) {
      case 'MC':
        setMemory(0)
        break
      case 'MR':
        setDisplay(String(memory))
        setWaitingForOperand(true)
        break
      case 'M+':
        setMemory((m) => m + val)
        setWaitingForOperand(true)
        break
      case 'M-':
        setMemory((m) => m - val)
        setWaitingForOperand(true)
        break
      default:
        break
    }
  }, [display, memory])

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return

      if (e.key >= '0' && e.key <= '9') {
        inputDigit(parseInt(e.key, 10))
      } else if (e.key === '.' || e.key === ',') {
        inputDecimal()
      } else if (e.key === '+') {
        handleOperator('+')
      } else if (e.key === '-') {
        handleOperator('-')
      } else if (e.key === '*') {
        handleOperator('×')
      } else if (e.key === '/') {
        e.preventDefault()
        handleOperator('÷')
      } else if (e.key === '^') {
        handleOperator('^')
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault()
        handleEquals()
      } else if (e.key === 'Backspace') {
        handleBackspace()
      } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        clearAll()
      } else if (e.key === '%') {
        inputPercent()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [inputDigit, inputDecimal, handleOperator, handleEquals, handleBackspace, clearAll, inputPercent])

  const nextTheme = () => {
    const themes = ['dark', 'light', 'glass', 'neon']
    const currentIndex = themes.indexOf(theme)
    setTheme(themes[(currentIndex + 1) % themes.length])
  }

  return (
    <div className={`calculator-container ${isScientific ? 'scientific-active' : ''}`} data-theme={theme}>
      <div className="calculator">
        {/* Top Control Bar */}
        <div className="calculator-header">
          <div className="header-left">
            <button
              className={`header-btn ${isScientific ? 'active' : ''}`}
              onClick={() => setIsScientific(!isScientific)}
              title="Modo Científico"
            >
              Sci
            </button>

            {isScientific && (
              <button
                className="header-btn unit-btn"
                onClick={() => setAngleUnit(angleUnit === 'DEG' ? 'RAD' : 'DEG')}
                title="Unidad de Ángulo"
              >
                {angleUnit}
              </button>
            )}
          </div>

          <div className="header-right">
            <button className="header-btn theme-btn" onClick={nextTheme} title={`Tema actual: ${theme}`}>
              🎨 <span className="theme-name">{theme}</span>
            </button>

            <button
              className={`header-btn ${showHistory ? 'active' : ''}`}
              onClick={() => setShowHistory(!showHistory)}
              title="Historial de Cálculos"
            >
              📜 {history.length > 0 && <span className="history-badge">{history.length}</span>}
            </button>
          </div>
        </div>

        {/* Display Area */}
        <div className="calculator-display-container">
          <div className="calculator-formula">{formula}</div>
          <div className="calculator-display">{formatDisplay(display)}</div>
        </div>

        {/* Memory Bar */}
        <div className="memory-bar">
          <button className={`mem-btn ${memory !== 0 ? 'mem-active' : ''}`} onClick={() => handleMemory('MC')}>
            MC
          </button>
          <button className="mem-btn" onClick={() => handleMemory('MR')}>
            MR
          </button>
          <button className="mem-btn" onClick={() => handleMemory('M+')}>
            M+
          </button>
          <button className="mem-btn" onClick={() => handleMemory('M-')}>
            M-
          </button>
          {memory !== 0 && <span className="memory-indicator" title={`Memoria guardada: ${memory}`}>M</span>}
        </div>

        {/* Keypad Layout */}
        <div className="keypad-layout">
          {/* Scientific Section */}
          {isScientific && (
            <div className="calculator-keypad scientific-keypad">
              <button className="key key-sci" onClick={() => handleScientificSingle('sin')}>sin</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('cos')}>cos</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('tan')}>tan</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('sqrt')}>√</button>

              <button className="key key-sci" onClick={() => handleScientificSingle('square')}>x²</button>
              <button className={`key key-sci ${operator === '^' && waitingForOperand ? 'key-operator-active' : ''}`} onClick={() => handleOperator('^')}>xʸ</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('reciprocal')}>1/x</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('factorial')}>n!</button>

              <button className="key key-sci" onClick={() => handleScientificSingle('ln')}>ln</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('log')}>log</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('pi')}>π</button>
              <button className="key key-sci" onClick={() => handleScientificSingle('e')}>e</button>
            </div>
          )}

          {/* Standard Keypad */}
          <div className="calculator-keypad standard-keypad">
            <button className="key key-function" onClick={clearAll}>
              {previousValue == null && display === '0' ? 'AC' : 'C'}
            </button>
            <button className="key key-function" onClick={handleBackspace} title="Borrar último dígito (Backspace)">
              ⌫
            </button>
            <button className="key key-function" onClick={toggleSign}>
              ±
            </button>
            <button className="key key-function" onClick={inputPercent}>
              %
            </button>

            <button className="key" onClick={() => inputDigit(7)}>7</button>
            <button className="key" onClick={() => inputDigit(8)}>8</button>
            <button className="key" onClick={() => inputDigit(9)}>9</button>
            <button
              className={`key key-operator ${operator === '÷' && waitingForOperand ? 'key-operator-active' : ''}`}
              onClick={() => handleOperator('÷')}
            >
              ÷
            </button>

            <button className="key" onClick={() => inputDigit(4)}>4</button>
            <button className="key" onClick={() => inputDigit(5)}>5</button>
            <button className="key" onClick={() => inputDigit(6)}>6</button>
            <button
              className={`key key-operator ${operator === '×' && waitingForOperand ? 'key-operator-active' : ''}`}
              onClick={() => handleOperator('×')}
            >
              ×
            </button>

            <button className="key" onClick={() => inputDigit(1)}>1</button>
            <button className="key" onClick={() => inputDigit(2)}>2</button>
            <button className="key" onClick={() => inputDigit(3)}>3</button>
            <button
              className={`key key-operator ${operator === '-' && waitingForOperand ? 'key-operator-active' : ''}`}
              onClick={() => handleOperator('-')}
            >
              −
            </button>

            <button className="key" onClick={() => inputDigit(0)}>0</button>
            <button className="key" onClick={inputDecimal}>.</button>
            <button
              className={`key key-operator ${operator === '+' && waitingForOperand ? 'key-operator-active' : ''}`}
              onClick={() => handleOperator('+')}
            >
              +
            </button>
            <button className="key key-operator key-equals" onClick={handleEquals}>
              =
            </button>
          </div>
        </div>

        {/* History Panel */}
        {showHistory && (
          <div className="history-panel">
            <div className="history-header">
              <h3>Historial</h3>
              {history.length > 0 && (
                <button className="history-clear-btn" onClick={clearHistory}>
                  Limpiar
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="history-empty">Sin cálculos recientes</p>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="history-item"
                    onClick={() => {
                      setDisplay(item.result)
                      setWaitingForOperand(true)
                    }}
                    title="Hacer clic para cargar el resultado"
                  >
                    <div className="history-expr">{item.expression} =</div>
                    <div className="history-result">{formatDisplay(item.result)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Calculator
