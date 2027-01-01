import { describe, it, expect } from 'vitest'
import { parseSermonTitle, parseGroupName, speakerLabel, UNATTRIBUTED_SPEAKER } from '@/lib/parsers'

describe('parseSermonTitle', () => {
  it('parses "Mosaic Christian Fellowship: "Title" by Pastor Name"', () => {
    const result = parseSermonTitle('Mosaic Christian Fellowship: "Thriving by Making Disciples" by Pastor Andre Choi')
    expect(result.title).toBe('Thriving by Making Disciples')
    expect(result.speaker).toBe('Pastor Andre Choi')
  })

  it('parses "Mosaic Christian Fellowship Live: "Title" Pastor Name"', () => {
    const result = parseSermonTitle('Mosaic Christian Fellowship Live: "Anchoring: The Love of God"  Pastor Dave Park')
    expect(result.title).toBe('Anchoring: The Love of God')
    expect(result.speaker).toBe('Pastor Dave Park')
  })

  it('parses quoted title by Pastor Name (no prefix)', () => {
    const result = parseSermonTitle('"Our God of Promise" by Pastor Dave Park')
    expect(result.title).toBe('Our God of Promise')
    expect(result.speaker).toBe('Pastor Dave Park')
  })

  it('parses "MM/DD/YYYY Series: Title"', () => {
    const result = parseSermonTitle('02/22/2026 Genesis: When Promise Feels Uncertain')
    expect(result.title).toBe('When Promise Feels Uncertain')
    expect(result.speaker).toBeNull()
    expect(result.seriesHint).toBe('Genesis')
  })

  it('parses "Month Day - Title"', () => {
    const result = parseSermonTitle('Sep 22 - Groaning for Glory (AUDIO FIXED)')
    expect(result.title).toBe('Groaning for Glory')
    expect(result.speaker).toBeNull()
  })

  it('returns raw title when no pattern matches', () => {
    const result = parseSermonTitle('Some Random Video Title')
    expect(result.title).toBe('Some Random Video Title')
    expect(result.speaker).toBeNull()
    expect(result.parsed).toBe(false)
  })

  it('handles "Title" by Pastor Name with Mosaic prefix and pipe', () => {
    const result = parseSermonTitle('Mosaic Christian Fellowship Live | "True Blessing in the New Year" by Pastor Gene Joo')
    expect(result.title).toBe('True Blessing in the New Year')
    expect(result.speaker).toBe('Pastor Gene Joo')
  })

  it('keeps "by" inside a series or quoted title', () => {
    const known = parseSermonTitle('Guard and Contend: "Known By Love" by Pastor Richard Lee')
    expect(known.title).toBe('Guard and Contend: "Known By Love"')
    expect(known.speaker).toBe('Pastor Richard Lee')

    const design = parseSermonTitle('Different by Design: "Money" by Pastor Dave Park')
    expect(design.title).toBe('Different by Design: "Money"')

    const unnamed = parseSermonTitle('Guard and Contend: "Known By Love"')
    expect(unnamed.title).toBe('Guard and Contend: "Known By Love"')
    expect(unnamed.speaker).toBeNull()
  })

  it('captures speaker from "by:" with colon', () => {
    const result = parseSermonTitle('"From Idolatry to Promise" by: Pastor Dave Park')
    expect(result.title).toBe('From Idolatry to Promise')
    expect(result.speaker).toBe('Pastor Dave Park')
  })

  it('captures guest speakers without "Pastor" prefix', () => {
    const result = parseSermonTitle('Mosaic Christian Fellowship Live | "Work as a Holy Calling" by Bill Merrifield | July 16')
    expect(result.title).toBe('Work as a Holy Calling')
    expect(result.speaker).toBe('Bill Merrifield')
  })

  it('takes the LAST "by" match when title contains mid-phrase "by"', () => {
    const result = parseSermonTitle('Mosaic Christian Fellowship: "Thriving by Making Disciples" by Pastor Andre Choi')
    expect(result.title).toBe('Thriving by Making Disciples')
    expect(result.speaker).toBe('Pastor Andre Choi')
  })

  it('captures speaker from arbitrary prefix series with "by" tail', () => {
    const result = parseSermonTitle('Mosaic Family Series: Revolutionary Marriage: by Pastor Dave Park')
    expect(result.speaker).toBe('Pastor Dave Park')
    expect(result.title).toBe('Mosaic Family Series: Revolutionary Marriage')
  })

  it('captures speaker from unquoted title ending in "by Pastor Name"', () => {
    const result = parseSermonTitle('The Benefit that Outweighs the Cost by Pastor Sam An')
    expect(result.title).toBe('The Benefit that Outweighs the Cost')
    expect(result.speaker).toBe('Pastor Sam An')
  })

  it('returns null speaker when title has no attribution', () => {
    const result = parseSermonTitle('Wrestling with Promise')
    expect(result.title).toBe('Wrestling with Promise')
    expect(result.speaker).toBeNull()
    expect(result.parsed).toBe(false)
  })

  it('parses 2-digit-year date prefix', () => {
    const result = parseSermonTitle('3/15/26 Genesis: "Jacob’s Favoritism" by: Andre Choi')
    expect(result.seriesHint).toBe('Genesis')
    expect(result.speaker).toBe('Andre Choi')
    expect(result.title).toBe('Jacob’s Favoritism')
  })
})

describe('parseSermonTitle with a Korean vowel typed as a bar', () => {
  it('reads the quoted title and the speaker after it', () => {
    expect(parseSermonTitle('Christmas Service “What Are You Seeking”ㅣDave Park')).toMatchObject({
      title: 'What Are You Seeking',
      speaker: 'Dave Park',
      parsed: true,
    })
  })
})

describe('parseSermonTitle with a featured guest', () => {
  it.each(['ft. Ruby', 'feat. Ruby', 'featuring Ruby'])('leaves "%s" out of the speaker name', (guest) => {
    expect(parseSermonTitle(`"A Title" by Pastor Richard ${guest}`).speaker).toBe('Pastor Richard')
    expect(parseSermonTitle(`"A Title" | Pastor Richard ${guest}`).speaker).toBe('Pastor Richard')
  })
})

describe('parseSermonTitle with a titled guest speaker', () => {
  it.each([
    ['Jesus and First Century City Speeches by Dr. Mac Pier', 'Jesus and First Century City Speeches', 'Dr. Mac Pier'],
    ['Mosaic Christian Fellowship Live | "Work, For the Lord is with You" by Rev. Dr. Stephen Coleman', 'Work, For the Lord is with You', 'Rev. Dr. Stephen Coleman'],
    ['"Life Changing Christ Encounters" by Dr. Ron Walborn | Feb. 4 | Book of Joshua', 'Life Changing Christ Encounters', 'Dr. Ron Walborn'],
  ])('keeps the whole name in %s', (raw, title, speaker) => {
    expect(parseSermonTitle(raw)).toMatchObject({ title, speaker })
  })
})

describe('parseGroupName', () => {
  it('parses "Demographic FG # (Day @ Location)"', () => {
    const result = parseGroupName('YA Co-Ed FG 1 (Tuesdays @ Dumont)')
    expect(result.demographic).toBe('YA Co-Ed')
    expect(result.dayOfWeek).toBe('Tuesday')
    expect(result.location).toBe('Dumont')
    expect(result.parsed).toBe(true)
  })

  it('parses "50+ FG (Fridays @ Northvale)"', () => {
    const result = parseGroupName('50+ FG (Fridays @ Northvale)')
    expect(result.demographic).toBe('50+')
    expect(result.dayOfWeek).toBe('Friday')
    expect(result.location).toBe('Northvale')
  })

  it('parses "Mom\'s with Minis Kids FG (Thursdays @ Old Tappan/Englewood Cliffs)"', () => {
    const result = parseGroupName("Mom's with Minis Kids FG (Thursdays @ Old Tappan/Englewood Cliffs)")
    expect(result.demographic).toBe('Moms')
    expect(result.dayOfWeek).toBe('Thursday')
    expect(result.location).toBe('Old Tappan/Englewood Cliffs')
  })

  it('parses multi-word location with ampersand', () => {
    const result = parseGroupName("YA Men's FG 1 (Wednesdays & Fort Lee)")
    expect(result.demographic).toBe("YA Men's")
    expect(result.dayOfWeek).toBe('Wednesday')
    expect(result.location).toBe('Fort Lee')
  })

  it('returns fallback for non-FG groups', () => {
    const result = parseGroupName('Welcoming Team')
    expect(result.demographic).toBe('General')
    expect(result.dayOfWeek).toBeNull()
    expect(result.location).toBeNull()
    expect(result.parsed).toBe(false)
  })
})

describe('speakerLabel', () => {
  it('returns the speaker when one was parsed', () => {
    expect(speakerLabel('Pastor Dave Park')).toBe('Pastor Dave Park')
  })

  it('returns null for the unattributed sentinel, which is truthy and used to render', () => {
    // 'Undefined' is a non-empty string, so `{sermon.speaker && ...}` printed it verbatim.
    expect(UNATTRIBUTED_SPEAKER).toBeTruthy()
    expect(speakerLabel(UNATTRIBUTED_SPEAKER)).toBeNull()
  })

  it('returns null for missing or blank values', () => {
    expect(speakerLabel(null)).toBeNull()
    expect(speakerLabel(undefined)).toBeNull()
    expect(speakerLabel('   ')).toBeNull()
  })

  it('trims surrounding whitespace', () => {
    expect(speakerLabel('  Andre Choi  ')).toBe('Andre Choi')
  })
})
