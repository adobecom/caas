import '@testing-library/jest-dom/extend-expect';
import {
    screen,
    fireEvent,
} from '@testing-library/react';

import setup from '../../../Testing/Utils/Settings';
import { testAccessibility } from '../../../Testing/Utils/a11yTest';
import { Info } from '../Info';
import {
    DEFAULT_PROPS,
    DESKTOP_WIDTH,
    NON_DESKTOP_WIDTH,
} from '../../../Testing/Constants/FiltersInfo';


const renderFiltersInfo = setup(Info, DEFAULT_PROPS);
const originalUrl = window.location.href;

describe('Consonant/Filters/Left/Filters Info', () => {
    afterEach(() => {
        window.history.replaceState({}, '', originalUrl);
    });

    test.each([
        [true, 1023, true],
        [true, 1024, false],
        [false, 1024, true],
        [false, 1199, true],
        [false, 1200, false],
    ])('C2=%s at %ipx uses mobile controls=%s', (useC2Caas, windowWidth, mobile) => {
        renderFiltersInfo({ useC2Caas, windowWidth, enabled: true, filtersQty: 1 });
        expect(Boolean(screen.queryByTestId('consonant-FiltersInfo-btnWrapper'))).toBe(mobile);
    });

    test.each(['', '?v=c2'])('should retain the legacy results count without the C2 prop for URL "%s"', (query) => {
        window.history.replaceState({}, '', `/${query}`);
        renderFiltersInfo({ cardsQty: 25 });

        expect(screen.getByTestId('consonant-FiltersInfo-results')).toHaveTextContent('25 Results');
    });

    test('should omit duplicate C2 desktop results while preserving the title and sort', () => {
        renderFiltersInfo({
            useC2Caas: true,
            enabled: true,
            windowWidth: DESKTOP_WIDTH,
            cardsQty: 25,
            sortOptions: [{ sort: 'featured' }],
        });

        expect(screen.queryByTestId('consonant-FiltersInfo-results')).not.toBeInTheDocument();
        expect(screen.getByTestId('consonant-FiltersInfo-title')).toBeInTheDocument();
        expect(screen.getByTestId('consonant-Select')).toBeInTheDocument();
    });

    test('should not leave an empty C2 info wrapper when no title is authored', () => {
        renderFiltersInfo({ useC2Caas: true, enabled: true }, { collection: { showTotalResults: true, i18n: { title: '' } } });

        expect(screen.queryByTestId('consonant-FiltersInfo-results')).not.toBeInTheDocument();
        expect(screen.getByTestId('consonant-FiltersInfo').querySelector('.consonant-FiltersInfo-wrapper')).not.toBeInTheDocument();
    });

    test.each([
        [NON_DESKTOP_WIDTH, true],
        [DESKTOP_WIDTH, false],
    ])('should preserve C2 results at width %i with panel enabled %s', (windowWidth, enabled) => {
        renderFiltersInfo({ useC2Caas: true, windowWidth, enabled, cardsQty: 25 });

        expect(screen.getByTestId('consonant-FiltersInfo-results')).toHaveTextContent('25 Results');
    });

    test('should be able to render without title', () => {
        renderFiltersInfo({}, { collection: { i18n: { title: '' } } });

        const titleElement = screen.queryByTestId('consonant-FiltersInfo-title');

        expect(titleElement).toBeNull();
    });
    test('should render without total result', () => {
        renderFiltersInfo({}, { collection: { showTotalResults: false } });

        const resultsElement = screen.queryByTestId('consonant-FiltersInfo-results');

        expect(resultsElement).toBeNull();
    });
    test('should not render selected filters', () => {
        renderFiltersInfo();

        const selectedFiltersWrapper = screen.queryByTestId('consonant-ChosenFilters');

        expect(selectedFiltersWrapper).toBeNull();
    });
    test('should be able to render a mobile button', () => {
        renderFiltersInfo({ windowWidth: NON_DESKTOP_WIDTH, selectedFiltersQty: 1, filtersQty: 1 });

        const btnWrapperElement = screen.queryByTestId('consonant-FiltersInfo-btnWrapper');

        expect(btnWrapperElement).not.toBeNull();

        const btnSelectedElement = screen.queryByTestId('consonant-FiltersInfo-btnSelected');

        expect(btnSelectedElement).not.toBeNull();
        expect(btnSelectedElement).toHaveTextContent('1');
    });

    test('should be able to render the sort component', () => {
        renderFiltersInfo({ sortOptions: [{ sort: 'featured' }] });

        const sortElement = screen.queryByTestId('consonant-Select');

        expect(sortElement).not.toBeNull();
    });

    test('should be able to toggle on mobile', () => {
        const { props: { onMobileFiltersToggleClick } } = renderFiltersInfo({
            filtersQty: 1,
            windowWidth: NON_DESKTOP_WIDTH,
        });

        const buttonElement = screen.queryByTestId('consonant-FiltersInfo-btn');

        expect(buttonElement).not.toBeNull();

        fireEvent.click(buttonElement);

        expect(onMobileFiltersToggleClick).toHaveBeenCalled();
    });

    // Accessibility test with jest-axe
    describe('Accessibility', () => {
        testAccessibility(renderFiltersInfo, {}, 'Filters Info');
    });
});
