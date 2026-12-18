import React from 'react';
import classNames from 'classnames';
import { useConfig } from '../Helpers/hooks';
import { useCardData } from './CardContext';
import CardHeader from './CardHeader/CardHeader';
import CardContent from './CardContent/CardContent';
import LinkBlocker from './LinkBlocker/LinkBlocker';

const C2HorizontalCard = () => {
    const {
        id, country, reference, lh, cardClassName, c2HorizontalCardOptions,
        optimizedImage, altText,
        hasBanner, disableBanners,
        bannerBackgroundColor, bannerFontColor, bannerIcon, bannerDescription,
        videoURL, videoURLToUse, gateVideo, useCenterVideoPlay,
        detailText, highlightedTitle, title, headingAria, headingLevel,
        highlightedDescription, description, parseMarkDown,
        linkBlockerTarget, overlay, ctaText, onFocus, tabIndex, ariaHidden,
    } = useCardData();
    const getConfig = useConfig();
    const isBlog = !c2HorizontalCardOptions?.hideDescription
        && c2HorizontalCardOptions?.variant !== 'related';
    const background = c2HorizontalCardOptions?.background ?? getConfig('collection', 'c2CardBackground');
    const classes = classNames('c2-horizontal', cardClassName, {
        'c2-horizontal--blog': isBlog,
        'c2-horizontal--related': !isBlog,
        'c2-horizontal--subtle': background === 'subtle',
        'c2-horizontal--transparent': background === 'transparent',
    });

    return (
        <li
            daa-lh={lh}
            className={classes}
            data-testid="consonant-Card"
            id={id}
            {...(country && { 'data-country': country })}
            {...(reference && { 'data-card-url': reference })}>
            <CardHeader
                image={optimizedImage}
                altText={altText}
                showBanner={hasBanner && !disableBanners}
                bannerBackgroundColor={bannerBackgroundColor}
                bannerFontColor={bannerFontColor}
                bannerIcon={bannerIcon}
                bannerDescription={bannerDescription}
                showVideoButton
                videoURL={videoURL}
                videoURLToUse={videoURLToUse}
                gateVideo={gateVideo}
                title={title}
                onFocus={onFocus}
                tabIndex={tabIndex}
                videoButtonClassName={`consonant-Card-videoIco ${useCenterVideoPlay ? 'center' : ''}`} />
            <div className="consonant-Card-content">
                <CardContent
                    showLabel
                    detailText={detailText}
                    isTitleOnly
                    highlightedTitle={highlightedTitle}
                    title={title}
                    headingAria={headingAria}
                    headingLevel={headingLevel}
                    parseMarkDown={parseMarkDown}
                    showText={isBlog}
                    highlightedDescription={highlightedDescription}
                    description={description} />
            </div>
            <LinkBlocker
                target={linkBlockerTarget}
                link={overlay}
                title={title}
                getsFocus
                ariaHidden={ariaHidden}
                daa={ctaText} />
        </li>
    );
};

export default C2HorizontalCard;
