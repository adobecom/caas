import React from 'react';
import { string, elementType, bool } from 'prop-types';

const titleType = {
    panelHeader: string,
    HeadingLevel: elementType.isRequired,
    showIcon: bool,
};

const defaultProps = {
    panelHeader: '',
    showIcon: false,
};

/**
 * Title for the left filter panel for the desktop breakpoint
 *
 * @component
 * @example
 * const props= {
    panelHeader: String,
 * }
 * return (
 *   <Title {...props}/>
 * )
 */
const Title = (props) => {
    const {
        panelHeader,
        HeadingLevel,
        showIcon,
    } = props;

    return (
        <HeadingLevel className="consonant-LeftFilters-deskTitle">
            {showIcon &&
            <svg
                className="consonant-LeftFilters-icon"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
                focusable="false">
                <path d="M1 5h3m5 0h8M1 13h8m5 0h3" />
                <circle cx="6.5" cy="5" r="2.5" />
                <circle cx="11.5" cy="13" r="2.5" />
            </svg>
            }
            {panelHeader}
        </HeadingLevel>
    );
};

Title.propTypes = titleType;
Title.defaultProps = defaultProps;

/* eslint-disable-next-line import/prefer-default-export */
export { Title };
