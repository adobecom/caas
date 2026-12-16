import React, { useMemo } from 'react';
import cuid from 'cuid';
import { useCardData } from './CardContext';
import CardHeader from './CardHeader/CardHeader';
import CardContent from './CardContent/CardContent';
import CardFooter from './CardFooter/CardFooter';
import LinkBlocker from './LinkBlocker/LinkBlocker';
import { useConfig } from '../Helpers/hooks';

const C2SmallCard = () => {
    const {
        id, country, reference, lh, cardClassName,
        optimizedImage, altText, c2SmallCardOptions,
        hasBanner, disableBanners, cardIcon,
        bannerBackgroundColor, bannerFontColor, bannerIcon, bannerDescription,
        badgeText, fromDexter, showCardBadges,
        videoURL, videoURLToUse, gateVideo, useCenterVideoPlay,
        logoSrc, logoAlt, logoBg, logoBorderBg,
        detailText,
        highlightedTitle, title, headingAria, headingLevel,
        highlightedDescription, description,
        parseMarkDown,
        footer, renderDivider, cardDate, startDate, endDate,
        extendFooterData, altCtaUsed, hideOnDemandDates,
        linkBlockerTarget, overlay, ctaText,
        onFocus, tabIndex, ariaHidden,
        renderOverlay, hideCTA,
    } = useCardData();

    const showImage = !c2SmallCardOptions?.hideImage;
    let showDetails = !c2SmallCardOptions?.hideDetailsText;
    const showTitle = !c2SmallCardOptions?.hideTitle;
    const showIcon = !c2SmallCardOptions?.hideIcon;
    const showLogo = !c2SmallCardOptions?.hideLogo;
    const showDescription = !c2SmallCardOptions?.hideDescription;
    const showFooter = !c2SmallCardOptions?.hideCTAs;

    const getConfig = useConfig();
    const detailsTextOption = getConfig('collection', 'detailsTextOption');
    const showProductIconOnly = detailsTextOption === 'productIcon';
    const products = useMemo(() => (detailsTextOption?.startsWith('product')
        ? Object.values(getConfig('products') || {}).filter((product) => product && product.tagID)
        : []), [detailsTextOption, getConfig]);

    let showProductInfo = false;
    let productInfo = null;
    if (products.length > 0) {
        const productData = products.find(product => product.tagID === detailText);
        if (productData?.title) {
            showProductInfo = true;
            productInfo = {
                tagImage: productData.tagImage,
                title: productData.title
            };
            console.log('productInfo:', productInfo);
        } else {
            showDetails = false;
        }
    }

    return (
        <li
            daa-lh={lh}
            className={`c2-small ${cardClassName}`}
            data-testid="consonant-Card"
            id={id}
            {...(country && { 'data-country': country })}
            {...(reference && { 'data-card-url': reference })}>
            {showImage && <CardHeader
                image={optimizedImage}
                altText={altText}
                isIcon={false}
                showBanner={hasBanner && !disableBanners}
                bannerBackgroundColor={bannerBackgroundColor}
                bannerFontColor={bannerFontColor}
                bannerIcon={bannerIcon}
                bannerDescription={bannerDescription}
                showBadge={!!(fromDexter || showCardBadges)}
                badgeText={badgeText}
                showVideoButton
                videoURL={videoURL}
                videoURLToUse={videoURLToUse}
                gateVideo={gateVideo}
                title={title}
                onFocus={onFocus}
                tabIndex={tabIndex}
                videoButtonClassName={`consonant-Card-videoIco ${useCenterVideoPlay ? 'center' : ''}`}
                showLogo={!!logoSrc}
                logoSrc={logoSrc}
                logoAlt={logoAlt || ''}
                logoBg={logoBg}
                logoBorderBg={logoBorderBg}
                showIconLogo={false} />}

            <div className="consonant-Card-content">
                <CardContent
                    showLabel
                    detailText={showDetails && !showProductInfo ? detailText : ''}
                    productInfo={showDetails && showProductInfo ? productInfo : null}
                    productIconOnly={showProductIconOnly}
                    showIconAlt={false}
                    isTitleOnly={false}
                    showTitle={showTitle}
                    highlightedTitle={highlightedTitle}
                    title={showTitle ? title : ''}
                    headingAria={headingAria}
                    headingLevel={headingLevel}
                    parseMarkDown={parseMarkDown}
                    showText
                    highlightedDescription={highlightedDescription} 
                    showIcon={showIcon}
                    showLogo={showLogo}
                    logoSrc={logoSrc}
                    description={showDescription ? description : ''}
                    cardIcon={showIcon && cardIcon} />
                {showFooter &&
                footer.map(footerItem => (
                    <CardFooter
                        divider={renderDivider || footerItem.divider}
                        isFluid={footerItem.isFluid}
                        key={cuid()}
                        left={!hideOnDemandDates ? extendFooterData(footerItem.left) : []}
                        center={!altCtaUsed ? extendFooterData(footerItem.center) : []}
                        right={extendFooterData(footerItem.right)}
                        altRight={altCtaUsed ? extendFooterData(footerItem.altCta) : []}
                        cardDate={cardDate}
                        startDate={startDate}
                        endDate={endDate}
                        cardStyle="flex-card"
                        onFocus={onFocus}
                        title={title}
                        tabIndex={tabIndex}
                        renderOverlay={renderOverlay}
                        hideCTA={hideCTA}
                        isBlog={false}
                        isFlexCard={false} />
                ))}
            </div>
            {(renderOverlay) &&
            <LinkBlocker
                target={linkBlockerTarget}
                link={overlay}
                title={title}
                getsFocus
                ariaHidden={ariaHidden}
                tabIndex={ariaHidden ? -1 : 0}
                daa={ctaText} />}
        </li>
    );
};

export default C2SmallCard;
