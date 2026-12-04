import { defaultSettings } from "./schema.js";
import { classifyDomain, domainFromUrl, siteKey } from "./classify.js";

const settings = defaultSettings();

describe("tab classification", () => {
  test("default work domains are work, including subdomains", () => {
    expect(classifyDomain("docs.google.com", settings, [])).toBe("work");
    expect(classifyDomain("www.github.com", settings, [])).toBe("work");
    expect(classifyDomain("gist.github.com", settings, [])).toBe("work");
    expect(classifyDomain("canvas.instructure.com", settings, [])).toBe("work");
    expect(classifyDomain("uncc.instructure.com", settings, [])).toBe("work");
  });

  test("default distraction domains are non-work, including subdomains", () => {
    expect(classifyDomain("youtube.com", settings, [])).toBe("non-work");
    expect(classifyDomain("www.youtube.com", settings, [])).toBe("non-work");
    expect(classifyDomain("m.youtube.com", settings, [])).toBe("non-work");
    expect(classifyDomain("old.reddit.com", settings, [])).toBe("non-work");
    expect(classifyDomain("www.tiktok.com", settings, [])).toBe("non-work");
  });

  test("a domain on neither list defaults to work", () => {
    expect(classifyDomain("example.com", settings, [])).toBe("work");
    expect(classifyDomain("notyoutube.com", settings, [])).toBe("work");
    expect(classifyDomain("github.com.evil.com", settings, [])).toBe("work");
  });

  test("a manual override beats the blocklist and applies to subdomains", () => {
    const overrides = [{ domain: "youtube.com", userAssignedClassification: "work" }];
    expect(classifyDomain("youtube.com", settings, overrides)).toBe("work");
    expect(classifyDomain("www.youtube.com", settings, overrides)).toBe("work");
    expect(classifyDomain("m.youtube.com", settings, overrides)).toBe("work");
  });

  test("a more specific override wins over a parent override", () => {
    const overrides = [
      { domain: "youtube.com", userAssignedClassification: "work" },
      { domain: "music.youtube.com", userAssignedClassification: "non-work" },
    ];
    expect(classifyDomain("music.youtube.com", settings, overrides)).toBe("non-work");
    expect(classifyDomain("youtube.com", settings, overrides)).toBe("work");
  });

  test("an override can mark an unknown domain as non-work", () => {
    const overrides = [{ domain: "example.com", userAssignedClassification: "non-work" }];
    expect(classifyDomain("example.com", settings, overrides)).toBe("non-work");
    expect(classifyDomain("www.example.com", settings, overrides)).toBe("non-work");
  });

  test("the blocklist wins when a domain is on both lists", () => {
    const both = {
      ...settings,
      workDomains: settings.workDomains.concat(["youtube.com"]),
    };
    expect(classifyDomain("youtube.com", both, [])).toBe("non-work");
  });

  test("urls become a bare domain and site keys use the matched rule", () => {
    expect(domainFromUrl("https://www.youtube.com/watch?v=1")).toBe("youtube.com");
    expect(domainFromUrl("not a url")).toBeNull();
    expect(siteKey("m.youtube.com", settings)).toBe("youtube.com");
    expect(siteKey("notes.example.edu", settings)).toBe("notes.example.edu");
  });
});
