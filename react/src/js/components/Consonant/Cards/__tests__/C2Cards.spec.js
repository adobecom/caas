import { screen } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';

import Card from '../Card';
import { DEFAULT_PROPS_ONE_HALF } from '../../Testing/Constants/Card';
import { collection } from '../../Testing/Mocks/config.json';
import setup from '../../Testing/Utils/Settings';
import { testA11yForConfigs } from '../../Testing/Utils/a11yTest';

const renderCard = setup(Card, DEFAULT_PROPS_ONE_HALF, { wrapInList: true });

describe('C2 cards', () => {
    test.each(['c2-base', 'c2-small'])('%s renders the authored content and footer', (style) => {
        const { props } = renderCard({
            cardStyle: `${style}-card`,
            dateFormat: '{LLL} {dd}\n{timeRange}',
        });

        expect(screen.getByTestId('consonant-Card')).toHaveClass(style);
        expect(screen.getByTestId('consonant-Card-title')).toHaveTextContent(props.contentArea.title);
        expect(screen.getByTestId('consonant-Card-text')).toHaveTextContent(props.contentArea.description);
        const date = screen.getByTestId('consonant-DateIntervalInfobit');
        expect(date.querySelectorAll('br')).toHaveLength(1);
        expect(date.textContent).toBe(date.title.replace('\n', ''));
    });

    test('small card can hide media, description and actions while keeping the title', () => {
        renderCard({ cardStyle: 'c2-small-card' }, {
            collection: {
                ...collection,
                c2SmallCard: { hideImage: true, hideIcon: true, hideDescription: true, hideCTAs: true },
            },
        });

        expect(screen.getByTestId('consonant-Card-title')).toBeInTheDocument();
        expect(screen.queryByTestId('consonant-Card-header')).toBeNull();
        expect(screen.queryByTestId('consonant-Card-text')).toBeNull();
        expect(screen.queryByTestId('consonant-DateIntervalInfobit')).toBeNull();
    });

    test('horizontal related card renders a linked title without description or footer', () => {
        renderCard({ cardStyle: 'c2-horizontal-card', overlayLink: 'https://example.com/article' }, {
            collection: { ...collection, c2HorizontalCard: { variant: 'related' } },
        });

        expect(screen.getByTestId('consonant-Card')).toHaveClass('c2-horizontal--related');
        expect(screen.getByTestId('consonant-Card-title')).toBeInTheDocument();
        expect(screen.queryByTestId('consonant-Card-text')).toBeNull();
        expect(screen.queryByTestId('consonant-Card-footer')).toBeNull();
        expect(screen.getByRole('link', { name: /3 - Infobit/ })).toHaveAttribute('href', 'https://example.com/article');
    });

    test.each([
        [undefined, 'c2-horizontal--blog', true],
        [{ hideDescription: false }, 'c2-horizontal--blog', true],
        [{ hideDescription: true }, 'c2-horizontal--related', false],
        [{ variant: 'blog', hideDescription: true }, 'c2-horizontal--related', false],
    ])('horizontal Milo description setting %s renders the expected content', (options, className, showDescription) => {
        renderCard({ cardStyle: 'c2-horizontal-card' }, {
            collection: { ...collection, c2HorizontalCard: options },
        });
        expect(screen.getByTestId('consonant-Card')).toHaveClass(className);
        expect(Boolean(screen.queryByTestId('consonant-Card-text'))).toBe(showDescription);
    });

    test.each(['default', 'subtle', 'transparent'])('horizontal card respects Milo %s background', (background) => {
        renderCard({ cardStyle: 'c2-horizontal-card' }, {
            collection: { ...collection, c2CardBackground: background },
        });
        const card = screen.getByTestId('consonant-Card');
        expect(card.classList.contains('c2-horizontal--subtle')).toBe(background === 'subtle');
        expect(card.classList.contains('c2-horizontal--transparent')).toBe(background === 'transparent');
    });

    test('horizontal card keeps its explicit background over the collection background', () => {
        renderCard({ cardStyle: 'c2-horizontal-card' }, {
            collection: {
                ...collection,
                c2CardBackground: 'subtle',
                c2HorizontalCard: { variant: 'blog', background: 'default' },
            },
        });
        expect(screen.getByTestId('consonant-Card')).not.toHaveClass('c2-horizontal--subtle');
    });

    test('horizontal blog card renders the authored detail and subtle background option', () => {
        renderCard({ cardStyle: 'c2-horizontal-card' }, {
            collection: {
                ...collection,
                c2HorizontalCard: { variant: 'blog', background: 'subtle' },
            },
        });

        expect(screen.getByTestId('consonant-Card')).toHaveClass('c2-horizontal--blog', 'c2-horizontal--subtle');
        expect(screen.getByTestId('consonant-Card-text')).toHaveTextContent('Some Description');
        expect(screen.queryByTestId('consonant-Card-footer')).toBeNull();
    });

    test('horizontal video remains available and hidden carousel cards are not focusable', () => {
        renderCard({ cardStyle: 'c2-horizontal-card', ariaHidden: true, tabIndex: -1 });

        expect(screen.getByTestId('consonant-Card-videoIco')).toHaveAttribute('tabindex', '-1');
        expect(screen.getByLabelText('3 - Infobit')).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getByLabelText('3 - Infobit')).toHaveAttribute('tabindex', '-1');
    });

    testA11yForConfigs((props) => renderCard(props, {
        collection: { ...collection, c2HorizontalCard: { variant: 'related' } },
    }), [
        { name: 'C2 horizontal related card', props: { cardStyle: 'c2-horizontal-card' } },
    ]);

    testA11yForConfigs((props) => renderCard(props, {
        collection: { ...collection, c2HorizontalCard: { variant: 'blog' } },
    }), [
        { name: 'C2 horizontal blog card', props: { cardStyle: 'c2-horizontal-card' } },
    ]);
});
