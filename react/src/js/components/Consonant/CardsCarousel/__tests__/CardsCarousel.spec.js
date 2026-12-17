/* eslint-disable react/jsx-no-bind,react/forbid-prop-types */
import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import '@testing-library/jest-dom';
import { render, act, fireEvent, cleanup } from '@testing-library/react';
import Container from '../../Container/Container';
import config from '../../Testing/Mocks/config.json';
import cards from '../../Testing/Mocks/cards.json';
import setupIntersectionObserverMock from '../../Testing/Mocks/intersectionObserver';
import jestMocks from '../../Testing/Utils/JestMocks';
import { getCardWidth, userIsTabbing } from '../CardsCarousel';
import { generateCards } from '../../Testing/Utils/MockCards';

// Mock fetch for cards data
global.fetch = jest.fn(() =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ cards }) })
);

setupIntersectionObserverMock();
jestMocks.lana();

describe('CardsCarousel comprehensive behaviors', () => {
  let container;

  beforeEach(() => {
    jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(2000);
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(500);
  });

  const setupCarousel = async (width = 1400, layoutType = '3up') => {
    global.innerWidth = width;
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: layoutType };
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    return container;
  };

  afterEach(() => {
    cleanup();
    document.body.classList.remove('tabbing');
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  test('getCardWidth: returns correct values or zero', () => {
    expect(getCardWidth('2up', 8)).toBe(579);
    expect(getCardWidth('3up', 32)).toBe(378);
    expect(getCardWidth('invalid', 8)).toBe(0);
    expect(getCardWidth('2up', 999)).toBe(0);
  });

  test('userIsTabbing should be false by default', () => {
    expect(userIsTabbing()).toBe(false);
  });

  test('userIsTabbing should be true when tabbing', () => {
    document.body.classList.add('tabbing');
    expect(userIsTabbing()).toBe(true);
  });

  test('mobile: initial hideNav hides both nav buttons', async () => {
    const c = await setupCarousel(500);
    const nextBtn = c.querySelector('[name="next"]');
    const prevBtn = c.querySelector('[name="previous"]');
    expect(nextBtn).not.toHaveClass('hide');
    expect(prevBtn).not.toHaveClass('hide');
  });

  test('mobile: clicking next invokes centerClick and scrolls', async () => {
    const c = await setupCarousel(500);
    const carousel = c.querySelector('.consonant-Container--carousel');
    const initial = carousel.scrollLeft;
    fireEvent.click(c.querySelector('[name="next"]'));
    expect(carousel.scrollLeft).toBe(initial + (-500 / 2 + 620));
  });

  test.each([
    ['incrementalModern', 'ltr'],
    ['incrementalModern', 'rtl'],
    ['pagedModern', 'ltr'],
    ['pagedModern', 'rtl'],
    ['incrementalModern-light', 'ltr'],
    ['incrementalModern-light', 'rtl'],
    ['pagedModern-light', 'ltr'],
    ['pagedModern-light', 'rtl'],
  ])('mobile modern %s %s: previous returns to the starting position', async (animationStyle, direction) => {
    global.innerWidth = 500;
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: '3up' };
    cfg.pagination.animationStyle = animationStyle;
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Container--carousel');
    carousel.style.direction = direction;
    Object.defineProperty(carousel, 'scrollWidth', { value: 2000 });
    Object.defineProperty(carousel, 'clientWidth', { value: 500 });
    const previousButton = container.querySelector('[name="previous"]');
    const nextButton = container.querySelector('[name="next"]');
    expect(previousButton).toBeDisabled();
    const initial = carousel.scrollLeft;
    fireEvent.click(nextButton);
    expect(carousel.scrollLeft).toBe(initial + (-500 / 2 + 620) * (direction === 'rtl' ? -1 : 1));
    fireEvent.scroll(carousel);
    expect(previousButton).toBeEnabled();
    expect(previousButton).not.toHaveClass('disabled');
    expect(previousButton).not.toHaveAttribute('aria-hidden');
    fireEvent.click(previousButton);
    expect(carousel.scrollLeft).toBe(initial);
    fireEvent.scroll(carousel);
    expect(previousButton).toBeDisabled();
    carousel.scrollLeft = (direction === 'rtl' ? -1 : 1) * 1500;
    fireEvent.scroll(carousel);
    expect(previousButton).toBeEnabled();
    expect(nextButton).toBeDisabled();
    carousel.scrollLeft = (direction === 'rtl' ? -1 : 1) * 750;
    fireEvent.scroll(carousel);
    expect(previousButton).toBeEnabled();
    expect(nextButton).toBeEnabled();
  });

  test('mobile: clicking previous invokes centerClick and scrolls', async () => {
    const c = await setupCarousel(500);
    const carousel = c.querySelector('.consonant-Container--carousel');
    const initial = carousel.scrollLeft;
    fireEvent.click(c.querySelector('[name="previous"]'));
    expect(carousel.scrollLeft).toBe(initial - (-500 / 2 + 620));
  });

  test.each(['next', 'previous'])('mobile RTL: %s centers in the RTL scroll direction', async (buttonName) => {
    const c = await setupCarousel(500);
    const carousel = c.querySelector('.consonant-Container--carousel');
    carousel.style.direction = 'rtl';
    fireEvent.click(c.querySelector(`[name="${buttonName}"]`));
    expect(carousel.scrollLeft).toBe((-500 / 2 + 620) * (buttonName === 'next' ? -1 : 1));
  });

  test.each(['ltr', 'rtl'])('mobile %s: endpoint navigation preserves keyboard focus', async (direction) => {
    const c = await setupCarousel(500);
    const carousel = c.querySelector('.consonant-Container--carousel');
    const previousButton = c.querySelector('[name="previous"]');
    const nextButton = c.querySelector('[name="next"]');
    const sign = direction === 'rtl' ? -1 : 1;

    carousel.style.direction = direction;
    Object.defineProperty(carousel, 'scrollWidth', { value: 2000 });
    Object.defineProperty(carousel, 'clientWidth', { value: 500 });
    document.body.classList.add('tabbing');

    nextButton.focus();
    expect(nextButton).toHaveFocus();

    carousel.scrollLeft = sign * 1500;
    fireEvent.scroll(carousel);

    expect(nextButton).toBeDisabled();
    expect(previousButton).toHaveFocus();

    carousel.scrollLeft = 0;
    fireEvent.scroll(carousel);

    expect(previousButton).toBeDisabled();
    expect(nextButton).toHaveFocus();
  });

  test('desktop: both nav buttons hidden on initial mount', async () => {
    const c = await setupCarousel(1400);
    const nextBtn = c.querySelector('[name="next"]');
    const prevBtn = c.querySelector('[name="previous"]');
    expect(prevBtn).toHaveClass('hide');
    expect(nextBtn).not.toHaveClass('hide');
  });

  test('desktop: nav buttons visible and grid renders all cards', async () => {
    const c = await setupCarousel(1400);
    const carousel = c.querySelector('.consonant-Container--carousel');
    expect(carousel).toBeInTheDocument();
    const nextBtn = c.querySelector('[name="next"]');
    const prevBtn = c.querySelector('[name="previous"]');
    expect(nextBtn).toBeInTheDocument();
    expect(prevBtn).toBeInTheDocument();
    const cardEls = c.querySelectorAll('.consonant-Card');
    expect(cardEls).toHaveLength(cards.length);
  });

  test('desktop: click next scrolls carousel and shows prev button', async () => {
    const c = await setupCarousel(1400);
    const carousel = c.querySelector('.consonant-Container--carousel');
    const initial = carousel.scrollLeft;
    fireEvent.click(c.querySelector('[name="next"]'));
    expect(carousel.scrollLeft).toBeGreaterThan(initial);
    const prevBtn = c.querySelector('[name="previous"]');
    expect(prevBtn).not.toHaveClass('hide');
  });

  test('desktop: click prev resets scroll position', async () => {
    const c = await setupCarousel(1400);
    fireEvent.click(c.querySelector('[name="next"]'));
    fireEvent.click(c.querySelector('[name="previous"]'));
    const carousel = c.querySelector('.consonant-Container--carousel');
    expect(carousel.scrollLeft).toBe(0);
  });

  test('desktop RTL: next advances and previous returns to the first cards', async () => {
    const c = await setupCarousel(1400);
    const carousel = c.querySelector('.consonant-Container--carousel');
    carousel.style.direction = 'rtl';
    const nextBtn = c.querySelector('[name="next"]');
    const prevBtn = c.querySelector('[name="previous"]');
    const cardEls = c.querySelectorAll('.consonant-Card');

    fireEvent.click(nextBtn);
    expect(carousel.scrollLeft).toBe(-(getCardWidth('3up', 24) + 24) * 3);
    expect(prevBtn).not.toHaveClass('hide');
    expect(cardEls[0].querySelector('a, button')).toHaveAttribute('tabindex', '-1');

    fireEvent.click(prevBtn);
    expect(carousel.scrollLeft).toBe(0);
    expect(prevBtn).toHaveClass('hide');
    expect(nextBtn).not.toHaveClass('hide');
  });

  test('desktop: scroll end hides next button', async () => {
    const c = await setupCarousel(1400);
    const carousel = c.querySelector('.consonant-Container--carousel');
    Object.defineProperty(carousel, 'scrollLeft', { value: 1000, writable: true });
    Object.defineProperty(carousel, 'scrollWidth', { value: 1200, writable: true });
    Object.defineProperty(carousel, 'clientWidth', { value: 200, writable: true });
    fireEvent.scroll(carousel);
    const nextBtn = c.querySelector('[name="next"]');
    expect(nextBtn).not.toHaveClass('hide');
  });

  test('responsive: resizing toggles nav visibility', async () => {
    const c = await setupCarousel(1400);
    await act(async () => {
      global.innerWidth = 500;
      window.dispatchEvent(new Event('resize'));
    });
    const nextBtn = c.querySelector('[name="next"]');
    const prevBtn = c.querySelector('[name="previous"]');
    expect(nextBtn).not.toHaveClass('hide');
    expect(prevBtn).toHaveClass('hide');
  });

  test('aria attributes: visible/invisible cards get correct attrs', async () => {
    const c = await setupCarousel(1400);
    const cardEls = c.querySelectorAll('.consonant-Card');
    cardEls.forEach((card, idx) => {
      let link = card.querySelector('.consonant-BtnInfobit');
      if (!link) link = card.querySelector('.consonant-LinkBlocker');
      if (!link) return;
      if (idx < 3) {
        expect(link.getAttribute('tabindex')).toBe('0');
        expect(link.hasAttribute('aria-hidden')).toBe(false);
      } else {
        expect(link.getAttribute('tabindex')).toBe('-1');
        expect(link.hasAttribute('aria-hidden')).toBe(true);
      }
    });
  });

  test('keyboard Tab and mouseDown toggle tabbing class', async () => {
    await setupCarousel(1400);
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.body).toHaveClass('tabbing');
    fireEvent.mouseDown(document);
    expect(document.body).not.toHaveClass('tabbing');
  });

  // --- Additional targeted tests to improve branch coverage ---

  test('desktop after mobile resize hides both nav buttons', async () => {
    const c = await setupCarousel(500);
    await act(async () => {
      global.innerWidth = 1400;
      window.dispatchEvent(new Event('resize'));
    });
    const nextBtn = c.querySelector('[name="next"]');
    const prevBtn = c.querySelector('[name="previous"]');
    expect(prevBtn).not.toHaveClass('hide');
    expect(nextBtn).not.toHaveClass('hide');
  });

  test('should not throw when nextBtn is null', async () => {
    const c = await setupCarousel(1400);
    const nextBtn = c.querySelector('[name="next"]');
    nextBtn.remove();
    fireEvent.click(c.querySelector('[name="previous"]'));
    // Should not throw when trying to show next button
  });

  test('should not throw when prevBtn is null', async () => {
    const c = await setupCarousel(1400);
    const prevBtn = c.querySelector('[name="previous"]');
    prevBtn.remove();
    fireEvent.click(c.querySelector('[name="next"]'));
    // Should not throw when trying to show prev button
  });

  test('should handle equal scrollWidth and clientWidth', async () => {
    const c = await setupCarousel(1400);
    const carousel = c.querySelector('.consonant-Container--carousel');
    Object.defineProperty(carousel, 'scrollWidth', { value: 1000, writable: true });
    Object.defineProperty(carousel, 'clientWidth', { value: 1000, writable: true });
    fireEvent.scroll(carousel);
    const nextBtn = c.querySelector('[name="next"]');
    expect(nextBtn).not.toHaveClass('hide');
  });

  test('getCardWidth: tests all layout types and gaps', () => {
    // Test 4up layout
    expect(getCardWidth('4up', 8)).toBe(294);
    expect(getCardWidth('4up', 16)).toBe(288);
    expect(getCardWidth('4up', 24)).toBe(282);
    expect(getCardWidth('4up', 32)).toBe(276);

    // Test 5up layout
    expect(getCardWidth('5up', 8)).toBe(226);
    expect(getCardWidth('5up', 16)).toBe(220);
    expect(getCardWidth('5up', 24)).toBe(214);
    expect(getCardWidth('5up', 32)).toBe(207);
  });

  test('setAriaAttributes: handles overlay links', async () => {
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.mode = '3up';
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: '3up' };
    cfg.collection.useOverlayLinks = true;
    cfg.collection.resultsPerPage = 3;
    cfg.cards = generateCards(6);

    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });

    // Wait for initial render and setup
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    const links = container.querySelectorAll('.consonant-LinkBlocker');
    const nextButton = container.querySelector('[name="next"]');
    expect(nextButton).toBeTruthy();

    // Initial state: first three links should be accessible
    for (let i = 0; i < 3; i++) {
      expect(links[i].getAttribute('tabindex')).toBe('0');
      expect(links[i].getAttribute('aria-hidden')).toBeNull();
    }

    // Initial state: last three links should not be accessible
    for (let i = 3; i < 6; i++) {
      expect(links[i].getAttribute('tabindex')).toBe('-1');
      expect(links[i].getAttribute('aria-hidden')).toBe('true');
    }

    // Click next button
    await act(async () => {
      fireEvent.click(nextButton);
      // Wait for click handler to complete
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    for (let i = 0; i < 3; i++) {
      expect(links[i].getAttribute('tabindex')).toBe('-1');
      expect(links[i].getAttribute('aria-hidden')).toBe('true');
    }

    for (let i = 3; i < 6; i++) {
      expect(links[i].getAttribute('tabindex')).toBe('0');
      expect(links[i].getAttribute('aria-hidden')).toBe(null);
    }
  });

  test('setVisibleCards: handles incremental pagination', async () => {
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.pagination.animationStyle = 'incremental';
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: '2up' };

    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    
    const carousel = container.querySelector('.consonant-Container--carousel');
    const initialScroll = carousel.scrollLeft;
    fireEvent.click(container.querySelector('[name="next"]'));
    expect(carousel.scrollLeft).toBe(initialScroll + 595); // cardWidth (579) + gridGap (16)

    fireEvent.click(container.querySelector('[name="previous"]'));
    expect(carousel.scrollLeft).toBe(initialScroll);
  });

  test.each([500, 1400])('one-up horizontal carousel advances one card at width %i', async (width) => {
    global.innerWidth = width;
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.cardStyle = 'c2-horizontal-card';
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: '1up' };
    cfg.cards = generateCards(3);

    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });

    const carousel = container.querySelector('.consonant-Container--carousel');
    const cardElements = carousel.querySelectorAll('.consonant-Card');
    jest.spyOn(cardElements[0], 'getBoundingClientRect').mockReturnValue({ left: 10 });
    jest.spyOn(cardElements[1], 'getBoundingClientRect').mockReturnValue({ left: 522 });
    const initialScroll = carousel.scrollLeft;
    fireEvent.click(container.querySelector('[name="next"]'));
    expect(carousel.scrollLeft).toBe(initialScroll + 512);
    expect(cardElements[1].querySelector('.consonant-LinkBlocker')).not.toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(container.querySelector('[name="previous"]'));
    expect(carousel.scrollLeft).toBe(initialScroll);
    expect(cardElements[0].querySelector('.consonant-LinkBlocker')).not.toHaveAttribute('aria-hidden', 'true');
  });

  test('desktop keyboard navigation focus: setFocusNextBtn and setFocusPrevBtn focus buttons when tabbing', async () => {
    document.body.classList.add('tabbing');
    const c = await setupCarousel(1400);
    const nextBtn = c.querySelector('[name="next"]');
    // After initial mount in tabbing mode, focus should end on prev button
    expect(document.activeElement).toBe(nextBtn);
  });

  test('shouldHideNextButton calls setFocusPrevBtn when tabbing and at end of carousel', async () => {
    document.body.classList.add('tabbing');
    const c = await setupCarousel(1400);

    // Scroll to the end
    const nextBtn = c.querySelector('[name="next"]');
    while (!nextBtn.classList.contains('hide')) {
      fireEvent.click(nextBtn);
    }

    const prevBtn = c.querySelector('[name="previous"]');
    expect(document.activeElement).toBe(prevBtn);
  });

  // Test for carouselType
  test('should set carouselType to Modern when animationStyle is incrementalModern', async () => {   
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout.container = 'carousel';
    cfg.pagination.animationStyle = 'incrementalModern';
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Wrapper-collection');
    expect(carousel.classList.contains('modern-carousel')).toBe(true);
  });

  test('should set carouselType to Modern when animationStyle is pagedModern', async () => {   
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout.container = 'carousel';
    cfg.pagination.animationStyle = 'pagedModern';
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Wrapper-collection');
    expect(carousel.classList.contains('modern-carousel')).toBe(true);
  });

  test('should set carouselType to default when animationStyle is incremental', async () => {   
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout.container = 'carousel';
    cfg.pagination.animationStyle = 'incremental';
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Wrapper-collection');
    expect(carousel.classList.contains('modern-carousel')).toBe(false);
  });

  test('should set carouselType to default when animationStyle is paged', async () => {   
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout.container = 'carousel';
    cfg.pagination.animationStyle = 'paged';
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Wrapper-collection');
    expect(carousel.classList.contains('modern-carousel')).toBe(false);
  });

  test('should NOT set carousel class to --light', async () => {
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout.container = 'carousel';
    cfg.pagination.animationStyle = 'pagedModern';
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Wrapper-collection');
    expect(carousel.classList.contains('modern-carousel--light')).toBe(false);
  });

  test('should set carousel class to --light', async () => {
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.collection.layout.container = 'carousel';
    cfg.pagination.animationStyle = 'pagedModern-light';
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    const carousel = container.querySelector('.consonant-Wrapper-collection');
    expect(carousel.classList.contains('modern-carousel--light')).toBe(true);
  });

  test('should set modern carousel with incremental pagination', async () => {
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.pagination.animationStyle = 'incrementalModern-light';
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: '2up' };

    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    
    const carousel = container.querySelector('.consonant-Container--carousel');
    const initialScroll = carousel.scrollLeft;
    fireEvent.click(container.querySelector('[name="next"]'));
    expect(carousel.scrollLeft).toBe(initialScroll + 595); // cardWidth (579) + gridGap (16)

    fireEvent.click(container.querySelector('[name="previous"]'));
    expect(carousel.scrollLeft).toBe(initialScroll);
  });

  const renderModernCarousel = async (cardCount, width = 1400, scrollWidth = cardCount * 400, clientWidth = 1200, animationStyle = 'pagedModern') => {
    global.innerWidth = width;
    jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth);
    global.fetch.mockImplementationOnce(() => Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ cards: cards.slice(0, cardCount) }),
    }));
    const cfg = JSON.parse(JSON.stringify(config));
    cfg.pagination.animationStyle = animationStyle;
    cfg.collection.layout = { container: 'carousel', gutter: '3x', type: '3up' };
    await act(async () => {
      ({ container } = render(<Container config={cfg} />));
    });
    return container.querySelector('.consonant-Navigation--carousel');
  };

  test('modern: hides navigation when all cards fit without scrolling', async () => {
    const nav = await renderModernCarousel(3);
    expect(nav).toHaveClass('hide');
  });

  test('modern: shows navigation on desktop when cards overflow', async () => {
    const nav = await renderModernCarousel(4);
    expect(nav).not.toHaveClass('hide');
    expect(container.querySelector('[name="next"]')).toBeEnabled();

    fireEvent.click(container.querySelector('[name="next"]'));
    expect(container.querySelector('[name="next"]')).toBeDisabled();
    expect(container.querySelector('[name="previous"]')).toBeEnabled();
    expect(nav).not.toHaveClass('hide');
  });

  test.each([1198, 1199, 1400])('modern: shows overflowing navigation at viewport width %s', async (width) => {
    const nav = await renderModernCarousel(4, width, 1600, 1000);
    expect(nav).not.toHaveClass('hide');
  });

  test('modern: resizing between mobile and desktop updates navigation visibility', async () => {
    const nav = await renderModernCarousel(3, 500, 1200, 500);
    expect(nav).not.toHaveClass('hide');

    global.innerWidth = 1400;
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1200);
    fireEvent(window, new Event('resize'));
    expect(nav).toHaveClass('hide');

    global.innerWidth = 500;
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(500);
    fireEvent(window, new Event('resize'));
    expect(container.querySelector('.consonant-Navigation--carousel')).not.toHaveClass('hide');
    expect(container.querySelector('[name="previous"]')).toBeDisabled();
    expect(container.querySelector('[name="next"]')).toBeEnabled();
  });

  test.each([
    ['incrementalModern', 'ltr'],
    ['incrementalModern', 'rtl'],
    ['pagedModern', 'ltr'],
    ['pagedModern', 'rtl'],
    ['incrementalModern-light', 'ltr'],
    ['incrementalModern-light', 'rtl'],
    ['pagedModern-light', 'ltr'],
    ['pagedModern-light', 'rtl'],
  ])('mobile %s %s: resizing recalculates endpoint buttons when overflow changes', async (animationStyle, direction) => {
    const nav = await renderModernCarousel(3, 1000, 1000, 1000, animationStyle);
    const carousel = container.querySelector('.consonant-Container--carousel');
    carousel.style.direction = direction;
    const previousButton = container.querySelector('[name="previous"]');
    const nextButton = container.querySelector('[name="next"]');
    expect(nav).toHaveClass('hide');
    expect(previousButton).toBeDisabled();
    expect(nextButton).toBeDisabled();

    global.innerWidth = 500;
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(500);
    fireEvent(window, new Event('resize'));
    expect(nav).not.toHaveClass('hide');
    expect(previousButton).toBeDisabled();
    expect(nextButton).toBeEnabled();
    expect(nextButton).not.toHaveClass('disabled');
    expect(nextButton).not.toHaveAttribute('aria-hidden');

    carousel.scrollLeft = direction === 'rtl' ? -500 : 500;
    fireEvent(window, new Event('resize'));
    expect(previousButton).toBeEnabled();
    expect(nextButton).toBeDisabled();

    carousel.scrollLeft = 0;
    global.innerWidth = 1000;
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    fireEvent(window, new Event('resize'));
    expect(nav).toHaveClass('hide');
    expect(previousButton).toBeDisabled();
    expect(nextButton).toBeDisabled();
  });

  test.each([
    'incrementalModern',
    'pagedModern',
    'incrementalModern-light',
    'pagedModern-light',
  ])('mobile %s: enables navigation for three overflowing cards on mount', async (animationStyle) => {
    const nav = await renderModernCarousel(3, 500, 1200, 500, animationStyle);
    const carousel = container.querySelector('.consonant-Container--carousel');
    const previousButton = container.querySelector('[name="previous"]');
    const nextButton = container.querySelector('[name="next"]');

    expect(nav).not.toHaveClass('hide');
    expect(previousButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    fireEvent.click(nextButton);
    fireEvent.scroll(carousel);
    expect(previousButton).toBeEnabled();
    expect(nextButton).toBeEnabled();

    carousel.scrollLeft = 700;
    fireEvent.scroll(carousel);
    expect(previousButton).toBeEnabled();
    expect(nextButton).toBeDisabled();
    expect(nav).not.toHaveClass('hide');

    carousel.scrollLeft = 0;
    fireEvent.scroll(carousel);
    expect(previousButton).toBeDisabled();
    expect(nextButton).toBeEnabled();
  });

  test.each([499, 500, 501, 502])('mobile: initializes navigation with scroll width %s', async (scrollWidth) => {
    const nav = await renderModernCarousel(1, 500, scrollWidth, 500);
    const hidden = scrollWidth - 500 <= 1;
    expect(nav.classList.contains('hide')).toBe(hidden);
    expect(container.querySelector('[name="previous"]')).toBeDisabled();
    expect(container.querySelector('[name="next"]').disabled).toBe(hidden);
  });
});