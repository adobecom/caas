import { screen } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';

import Card from '../Card';
import { DEFAULT_PROPS_ONE_HALF } from '../../Testing/Constants/Card';
import { collection } from '../../Testing/Mocks/config.json';
import setup from '../../Testing/Utils/Settings';

const renderCard = setup(Card, DEFAULT_PROPS_ONE_HALF, { wrapInList: true });

describe('C2 cards', () => {
    test('horizontal card renders without options', () => {
        renderCard({
            cardStyle: 'c2-horizontal-card',
            contentArea: { title: 'Horizontal title', detailText: 'Horizontal details' },
        });

        expect(screen.getByTestId('consonant-Card')).toHaveClass('c2-horizontal-card');
        expect(screen.getByTestId('consonant-Card-title')).toHaveTextContent('Horizontal title');
        expect(screen.getByTestId('consonant-Card-label')).toHaveTextContent('Horizontal details');
    });

    test('horizontal card uses its configuration to hide details', () => {
        renderCard({
            cardStyle: 'c2-horizontal-card',
            contentArea: { title: 'Horizontal title', detailText: 'Horizontal details' },
        }, {
            collection: {
                ...collection,
                c2HorizontalCard: { hideDetailsText: true },
            },
        });

        expect(screen.getByTestId('consonant-Card-title')).toHaveTextContent('Horizontal title');
        expect(screen.queryByTestId('consonant-Card-label')).toBeNull();
    });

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
});
