import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Home from './page';

describe('home page', () => {
  it('renders the demo draft and accessible navigation on the first server render', () => {
    const html = renderToStaticMarkup(createElement(Home));

    expect(html).toContain('Pro Demo Dataset');
    expect(html).toContain('Cloud9 Kia');
    expect(html).toContain('FlyQuest');
    expect(html).toContain('Simulate Bo5 Fearless Draft');
    expect(html).toContain('role="tablist"');
    expect(html.match(/role="tab"/g)).toHaveLength(4);
    expect(html).toContain('id="tab-draft" type="button" role="tab" aria-selected="true"');
    expect(html).toContain('role="tabpanel" id="panel-draft"');
    expect(html).toContain('Riot Games');
  });
});