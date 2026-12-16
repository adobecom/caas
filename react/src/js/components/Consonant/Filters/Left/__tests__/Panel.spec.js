import '@testing-library/jest-dom/extend-expect';
import {
    screen,
    fireEvent,
} from '@testing-library/react';

import Panel from '../Panel';
import setup from '../../../Testing/Utils/Settings';
import { testAccessibility } from '../../../Testing/Utils/a11yTest';
import { filterPanel } from '../../../Testing/Mocks/config.json';
import {
    DEFAULT_PROPS,
    NON_DESKTOP_WIDTH,
    selectedAllFilters,
} from '../../../Testing/Constants/FilterPanelLeft';

const renderFilterPanel = setup(Panel, DEFAULT_PROPS);
const originalUrl = window.location.href;
const renderC2FilterPanel = (props, config) => renderFilterPanel({ ...props, useC2Caas: true }, config);

describe('Consonant/Left/Panel', () => {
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
        renderFilterPanel({ useC2Caas, windowWidth });
        expect(Boolean(screen.queryByTestId('consonant-LeftFilters-mobileFooterBtn'))).toBe(mobile);
    });

    test.each(['', '?v=c2'])('should retain the legacy header without the C2 prop, regardless of URL "%s"', (query) => {
        window.history.replaceState({}, '', `/${query}`);
        const { config } = renderFilterPanel();
        const panel = screen.getByTestId('consonant-LeftFilters');
        const title = screen.getByRole('heading', { name: config.filterPanel.i18n.leftPanel.header });

        expect(panel).not.toHaveClass('consonant-LeftFilters--c2');
        expect(screen.queryByTestId('consonant-LeftFilters-results')).not.toBeInTheDocument();
        expect(panel.querySelector('.consonant-LeftFilters-icon')).not.toBeInTheDocument();
        expect(title.parentElement).toHaveClass('consonant-LeftFilters-header');
    });

    test.each(['', '?v=c1'])('should use the C2 prop instead of URL query "%s"', (query) => {
        window.history.replaceState({}, '', query);
        renderC2FilterPanel();
        const panel = screen.getByTestId('consonant-LeftFilters');

        expect(panel).not.toHaveClass('consonant-LeftFilters--c2');
        expect(panel.querySelector('.consonant-LeftFilters-icon')).toBeInTheDocument();
        expect(screen.getByTestId('consonant-LeftFilters-results')).toBeInTheDocument();
    });

    test('should be able to render all filters', () => {
        const { props: { filters } } = renderFilterPanel();

        const filterGroupElements = screen.queryAllByTestId('consonant-LeftFilter-items');

        expect(filterGroupElements).toHaveLength(filters.length);
    });
    test('should render total results', () => {
        renderFilterPanel({
            showTotalResults: true,
            windowWidth: NON_DESKTOP_WIDTH,
        });

        const footerTotalResElement = screen.queryByTestId('consonant-LeftFilters-mobileFooterTotalResQty');
        expect(footerTotalResElement).not.toBeNull();
    });

    test.each([0, 25])('should render %i results beside the desktop title', (resQty) => {
        const { config } = renderC2FilterPanel({ resQty });
        const resultsElement = screen.getByTestId('consonant-LeftFilters-results');

        expect(resultsElement).toHaveTextContent(`${resQty} Results`);
        expect(resultsElement).toHaveAttribute('role', 'status');
        expect(resultsElement).toHaveAttribute('aria-live', 'polite');
        expect(resultsElement.parentElement).toHaveTextContent(config.filterPanel.i18n.leftPanel.header);
        expect(resultsElement.closest('.consonant-LeftFilters-header')).not.toBeNull();
    });

    test('should use the authored results label in the desktop header', () => {
        renderC2FilterPanel({ resQty: 25 }, {
            collection: {
                showTotalResults: true,
                i18n: { totalResultsText: 'Matches: {total}' },
            },
        });

        expect(screen.getByTestId('consonant-LeftFilters-results')).toHaveTextContent('Matches: 25');
    });

    test('should use the authored C2 header when provided', () => {
        renderC2FilterPanel({}, {
            filterPanel: {
                ...filterPanel,
                i18n: {
                    ...filterPanel.i18n,
                    leftPanel: { ...filterPanel.i18n.leftPanel, c2Header: 'Filtrar' },
                },
            },
        });

        expect(screen.getByRole('heading', { name: 'Filtrar' })).toBeInTheDocument();
    });

    test('should show desktop results for C2 even when disabled in config', () => {
        renderC2FilterPanel({}, { collection: { showTotalResults: false } });

        expect(
            screen.getByTestId('consonant-LeftFilters-results'),
        ).toBeInTheDocument();
    });

    test('should keep the results count in the footer on mobile', () => {
        const { config } = renderC2FilterPanel({ resQty: 25, windowWidth: NON_DESKTOP_WIDTH });
        const resultsText = config.filterPanel.i18n.leftPanel.mobile.panel.totalResultsText;

        expect(screen.queryByTestId('consonant-LeftFilters-results')).not.toBeInTheDocument();
        expect(screen.getByTestId('consonant-LeftFilters')).not.toHaveClass('consonant-LeftFilters--c2');
        expect(document.querySelector('.consonant-LeftFilters-icon')).not.toBeInTheDocument();
        expect(screen.getByTestId('consonant-LeftFilters-mobileFooterTotalResQty')).toHaveTextContent(resultsText.replace('{total}', '25'));
    });

    test('should remove a chosen filter using its existing handler', () => {
        const { props: { onSelectedFilterClick } } = renderC2FilterPanel({
            filters: selectedAllFilters,
            selectedFiltersQty: 1,
        });
        const [chosenFilter] = screen.getAllByTestId('consonant-ChosenFilter');
        const [filter] = selectedAllFilters;

        fireEvent.click(chosenFilter);

        expect(onSelectedFilterClick).toHaveBeenCalledWith(filter.id, filter.items[0].id, false);
    });

    test('should be able to render mobile/tablet elements when filters selected', () => {
        const {
            config: {
                filterPanel: { i18n: { leftPanel: { mobile: { panel: { applyBtnText } } } } },
            },
        } = renderFilterPanel({
            filters: selectedAllFilters,
            windowWidth: NON_DESKTOP_WIDTH,
        });

        const mobileFooterClearElement = screen.queryByTestId('consonant-LeftFilters-mobileFooterClearBtn');
        expect(mobileFooterClearElement).not.toBeNull();

        const mobileFooterBtnElement = screen.queryByTestId('consonant-LeftFilters-mobileFooterBtn');
        expect(mobileFooterBtnElement).toHaveTextContent(applyBtnText);
    });

    test('Should be able to select a filter', () => {
        const { props: { onFilterClick } } = renderFilterPanel();

        const [filterItemElement] = screen.queryAllByTestId('consonant-LeftFilter-link');
        expect(filterItemElement).toBeDefined();

        fireEvent.click(filterItemElement);
        expect(onFilterClick).toHaveBeenCalled();
    });
    test('Should be able to clear all filters', () => {
        const { props: { onClearAllFilters } } = renderFilterPanel();

        const clearButtonElement = screen.queryByTestId('consonant-LeftFilters-clearLink');
        expect(clearButtonElement).not.toBeNull();

        fireEvent.click(clearButtonElement);
        expect(onClearAllFilters).toHaveBeenCalled();

        onClearAllFilters.mockClear();
    });
    test('Should be able to clear all filters using a mobile footer', () => {
        const { props: { onClearAllFilters } } = renderFilterPanel({
            filters: selectedAllFilters,
            windowWidth: NON_DESKTOP_WIDTH,
        });

        const mobileFooterClearElement = screen.queryByTestId('consonant-LeftFilters-mobileFooterClearBtn');
        expect(mobileFooterClearElement).not.toBeNull();

        fireEvent.click(mobileFooterClearElement);
        expect(onClearAllFilters).toHaveBeenCalled();

        onClearAllFilters.mockClear();
    });
    test('should be able to toggle on mobile', () => {
        const { props: { onMobileFiltersToggleClick } } = renderFilterPanel({
            windowWidth: NON_DESKTOP_WIDTH,
        });

        const mobileButtonBackElement = screen.queryByTestId('consonant-LeftFilters-mobBack');
        expect(mobileButtonBackElement).not.toBeNull();

        fireEvent.click(mobileButtonBackElement);
        expect(onMobileFiltersToggleClick).toHaveBeenCalledTimes(1);

        const mobileFooterBtnElement = screen.queryByTestId('consonant-LeftFilters-mobileFooterBtn');
        expect(mobileFooterBtnElement).not.toBeNull();

        fireEvent.click(mobileFooterBtnElement);
        expect(onMobileFiltersToggleClick).toHaveBeenCalledTimes(2);
    });

    test('should load analytics for panel', () => {
        renderFilterPanel();
        const leftFilterPanel = screen.queryByTestId('consonant-LeftFilters');
        expect(leftFilterPanel).toHaveAttribute('daa-lh', 'Filters');
    });

    // Accessibility test with jest-axe
    describe('Accessibility', () => {
        testAccessibility(renderFilterPanel, {}, 'Left Filter Panel');
        testAccessibility(renderC2FilterPanel, {}, 'C2 Left Filter Panel');
    });
});
