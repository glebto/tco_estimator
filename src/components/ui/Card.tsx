import React from 'react';

interface CardProps {
    children: React.ReactNode;
    title?: string;
    icon?: React.ReactNode;
    className?: string;
    noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
    children,
    title,
    icon,
    className = '',
    noPadding = false
}) => {
    return (
        <div className={`card ${className}`.trim()}>
            {title && (
                <div className="card__header">
                    {icon && <span className="card__icon-wrap">{icon}</span>}
                    <h2 className="card__title">{title}</h2>
                </div>
            )}
            <div className={noPadding ? undefined : 'card__body'}>{children}</div>
        </div>
    );
};
