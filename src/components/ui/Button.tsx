import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'success';
    size?: 'sm' | 'md' | 'lg';
    children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    type = 'button',
    ...props
}) => {
    const classes = ['btn', `btn--${variant}`, `btn--${size}`, className].filter(Boolean).join(' ');
    return (
        <button type={type} className={classes} {...props}>
            {children}
        </button>
    );
};
