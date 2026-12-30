import React, { useEffect, useState } from 'react'
import './NumberInput.scss'

interface props {
    onChange: (v:number)=>any,
    defaultValue: number,
    step?: number,
    min?: number,
    max?: number,
}

export default function NumberInput({onChange =(v)=>{}, defaultValue = 0, step = 1, min=-Infinity, max=Infinity} : props){
    const [value, setValue] = useState(defaultValue)
    function change(next: number) {
        setValue(next)
        onChange(next)
    }

    useEffect(()=>{
        setValue(defaultValue)
    }, [defaultValue, setValue])

    function update(dir: 1|-1){
        if(dir === -1 && value - step >= min){
            change(value-step)
        }
        else if(dir === 1 && value + step <= max){
            change(value+step)
        }
    }

    return <div className="number-input-component">
        <div className="btn unselectable" onClick={()=>update(-1)}>-</div>
        <input type="number" value={value} onChange={(e)=>change(parseInt(e.target.value))} />
        <div className="btn unselectable" onClick={()=>update(+1)}>+</div>
    </div>
}