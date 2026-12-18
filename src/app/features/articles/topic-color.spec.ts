import { TOPIC_COLORS, topicClass, topicColor } from './topic-color';

describe('topicColor', () => {
  it('should use the color stored for the topic', () => {
    expect(topicColor({ slug: 'work', name: 'Work', color: 'lilac' })).toBe('lilac');
  });

  it('should compute the same palette color for a topic without stored color', () => {
    const work = { slug: 'work', name: 'Work' };

    expect(TOPIC_COLORS).toContain(topicColor(work));
    expect(topicColor(work)).toBe(topicColor({ ...work }));
  });

  it('should ignore a stored color that is not in the palette', () => {
    const tag = { slug: 'work', name: 'Work', color: 'neon' } as unknown as Parameters<
      typeof topicColor
    >[0];

    expect(TOPIC_COLORS).toContain(topicColor(tag));
  });

  it('should build the CSS class of the topic', () => {
    expect(topicClass({ slug: 'work', name: 'Work', color: 'mint' })).toBe('topic--mint');
  });
});
