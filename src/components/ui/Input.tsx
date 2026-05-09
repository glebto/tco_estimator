import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', id, ...props }) => {
    const inputId = id ?? (label ? `input-${label.replace(/\s+/g, '-').slice(0, 24)}` : undefined);

    return (
        <div className="input-field">
            {label && (
                <label className="input-field__label" htmlFor={inputId}>
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={`input ${props.type === 'number' ? 'input--number' : ''} ${error ? 'input--error' : ''} ${className}`.trim()}
                {...props}
            />
            {error && <p className="input-field__error">{error}</p>}
        </div>
    );
};
