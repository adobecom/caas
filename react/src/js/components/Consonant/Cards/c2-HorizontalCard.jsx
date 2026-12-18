import React from 'react';
import { useCardData } from './CardContext';
import CardHeader from './CardHeader/CardHeader';
import CardContent from './CardContent/CardContent';
import LinkBlocker from './LinkBlocker/LinkBlocker';

const HorizontalCard = () => {
    const {
        id, country, reference, lh, cardClassName,
        optimizedImage, altText, c2HorizontalCardOptions,
        detailText, description,
        highlightedTitle, title, headingAria, headingLevel,
        parseMarkDown,
        linkBlockerTarget, overlay, ctaText,
        onFocus, tabIndex, ariaHidden,
    } = useCardData();

    // const showDetails = !c2HorizontalCardOptions?.hideDetails;
    const showDescription = !c2HorizontalCardOptions?.hideDescription;

    return (
        <li
            daa-lh={lh}
            className={`c2-horizontal-card ${cardClassName}`}
            data-testid="consonant-Card"
            id={id}
            {...(country && { 'data-country': country })}
            {...(reference && { 'data-card-url': reference })}>
            <CardHeader
                image={optimizedImage}
                altText={altText}
                isIcon={false}
                title={title}
                onFocus={onFocus}
                tabIndex={tabIndex} />
            <div className="consonant-Card-content">
                <CardContent
                    showLabel
                    detailText={detailText}
                    showIconAlt={false}
                    isTitleOnly
                    highlightedTitle={highlightedTitle}
                    title={title}
                    description={showDescription ? description : ''}
                    headingAria={headingAria}
                    headingLevel={headingLevel}
                    parseMarkDown={parseMarkDown}
                    showText
                    c2HorizontalCardOptions={c2HorizontalCardOptions} />
            </div>
            <LinkBlocker
                target={linkBlockerTarget}
                link={overlay}
                title={title}
                getsFocus
                ariaHidden={ariaHidden}
                tabIndex={ariaHidden ? -1 : 0}
                daa={ctaText} />
        </li>
    );
};

export default HorizontalCard;
