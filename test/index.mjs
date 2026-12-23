// Dependencies

import normalizeUrl from "normalize-url";
import parseUrl from "../dist/index.js";
import tester from "tester";

const INPUTS = [
    [
        "http://ionicabizau.net/blog"
      , {
            protocols: [ "http" ]
          , protocol: "http"
          , port: ""
          , resource: "ionicabizau.net"
          , host: "ionicabizau.net"
          , user: ""
          , pathname: "/blog"
          , hash: ""
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        "//ionicabizau.net/foo.js"
      , {
            protocols: ["http"]
          , protocol: "http"
          , port: ""
          , resource: "ionicabizau.net"
          , host: "ionicabizau.net"
          , user: ""
          , pathname: "/foo.js"
          , hash: ""
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        "http://domain.com/path/name#some-hash?foo=bar"
      , {
            protocols: ["http"]
          , protocol: "http"
          , port: ""
          , resource: "domain.com"
          , host: "domain.com"
          , user: ""
          , pathname: "/path/name"
          , hash: "some-hash?foo=bar"
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        ["git+ssh://git@host.xz/path/name.git", false]
      , {
            protocols: ["git", "ssh"]
          , protocol: "git"
          , port: ""
          , resource: "host.xz"
          , host: "host.xz"
          , user: "git"
          , pathname: "/path/name.git"
          , hash: ""
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        ["git@github.com:IonicaBizau/git-stats.git", false]
      , {
            protocols: ["ssh"]
          , protocol: "ssh"
          , port: ""
          , resource: "github.com"
          , host: "github.com"
          , user: "git"
          , pathname: "/IonicaBizau/git-stats.git"
          , hash: ""
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        ["http://ionicabizau.net/with-true-normalize", true]
      , {
            protocols: [ "http" ]
          , protocol: "http"
          , port: ""
          , resource: "ionicabizau.net"
          , host: "ionicabizau.net"
          , user: ""
          , pathname: "/with-true-normalize"
          , hash: ""
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        ["file:///etc/passwd?#http://a:1:1", false]
      , {
            protocols: [ "file" ]
          , protocol: "file"
          , port: ""
          , resource: ""
          , host: ""
          , user: ""
          , pathname: "/etc/passwd"
          , hash: "http://a:1:1"
          , search: ""
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        ["git@github.my-enterprise.com:my-org/my-repo.git", false],
        {
            protocols: [ 'ssh' ]
          , protocol: 'ssh'
          , port: ''
          , resource: 'github.my-enterprise.com'
          , host: 'github.my-enterprise.com'
          , user: 'git'
          , password: ''
          , pathname: '/my-org/my-repo.git'
          , hash: ''
          , search: ''
          , query: {}
          , parse_failed: false
        }
    ]
  , [
        ["org-12345678@github.my-enterprise.com:my-org/my-repo.git", false],
        {
            protocols: [ 'ssh' ]
          , protocol: 'ssh'
          , port: ''
          , resource: 'github.my-enterprise.com'
          , host: 'github.my-enterprise.com'
          , user: 'org-12345678'
          , password: ''
          , pathname: '/my-org/my-repo.git'
          , hash: ''
          , search: ''
          , query: {}
          , parse_failed: false
        }
    ]
  , [
      ["git@github.com:halup/Cloud.API.Gateway.git", false]
    , {
          protocols: [ "ssh" ]
        , protocol: "ssh"
        , port: ""
        , resource: "github.com"
        , host: "github.com"
        , user: "git"
        , pathname: "/halup/Cloud.API.Gateway.git"
        , hash: ""
        , search: ""
        , query: {}
        , parse_failed: false
      }
  ],
  [
    [
      "git@ssh.dev.azure.com:v3/ORG/My-Project/repo",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "ssh.dev.azure.com",
      host: "ssh.dev.azure.com",
      user: "git",
      password: "",
      pathname: "/v3/ORG/My-Project/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@ssh.dev.azure.com:v3/ORG/My%20Project/repo",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "ssh.dev.azure.com",
      host: "ssh.dev.azure.com",
      user: "git",
      password: "",
      pathname: "/v3/ORG/My%20Project/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@ssh.dev.azure.com:v3/ORG/My Project/repo",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "ssh.dev.azure.com",
      host: "ssh.dev.azure.com",
      user: "git",
      password: "",
      pathname: "/v3/ORG/My Project/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@ssh.dev.azure.com:v3/ORG/My-Project/repo",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "ssh.dev.azure.com",
      host: "ssh.dev.azure.com",
      user: "git",
      password: "",
      pathname: "/v3/ORG/My-Project/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "ORG@vs-ssh.visualstudio.com:v3/ORG/My-Project/repo",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "vs-ssh.visualstudio.com",
      host: "vs-ssh.visualstudio.com",
      user: "ORG",
      password: "",
      pathname: "/v3/ORG/My-Project/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "https://ORG@dev.azure.com/ORG/My%20Project/_git/repo",
      false,
    ],
    {
      protocols: ["https"],
      protocol: "https",
      port: "",
      resource: "dev.azure.com",
      host: "dev.azure.com",
      user: "ORG",
      password: "",
      pathname: "/ORG/My%20Project/_git/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "https://ORG@dev.azure.com/ORG/My-Project/_git/repo",
      false,
    ],
    {
      protocols: ["https"],
      protocol: "https",
      port: "",
      resource: "dev.azure.com",
      host: "dev.azure.com",
      user: "ORG",
      password: "",
      pathname: "/ORG/My-Project/_git/repo",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  // SSH URLs with hash fragments
  [
    [
      "git@github.com:IonicaBizau/git-stats.git#v1.0.0",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "github.com",
      host: "github.com",
      user: "git",
      password: "",
      pathname: "/IonicaBizau/git-stats.git",
      hash: "v1.0.0",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@github.com:owner/repo.git#feature/branch",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "github.com",
      host: "github.com",
      user: "git",
      password: "",
      pathname: "/owner/repo.git",
      hash: "feature/branch",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@github.com:owner/repo#semver:^1.0.0",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "github.com",
      host: "github.com",
      user: "git",
      password: "",
      pathname: "/owner/repo",
      hash: "semver:^1.0.0",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  // scp-like SSH URLs (issue #107)
  [
    [
      "first.last@host.com:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "host.com",
      host: "host.com",
      user: "first.last",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "1user@host.com:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "host.com",
      host: "host.com",
      user: "1user",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@[::1]:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "[::1]",
      host: "[::1]",
      user: "git",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@host.com:owner/répo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "host.com",
      host: "host.com",
      user: "git",
      password: "",
      pathname: "/owner/répo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "git@github.com:owner/c++.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "github.com",
      host: "github.com",
      user: "git",
      password: "",
      pathname: "/owner/c++.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "host.com:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "host.com",
      host: "host.com",
      user: "",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "192.168.0.1:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "192.168.0.1",
      host: "192.168.0.1",
      user: "",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "1host.com:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "1host.com",
      host: "1host.com",
      user: "",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "my_host.com:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "my_host.com",
      host: "my_host.com",
      user: "",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
  [
    [
      "[::1]:owner/repo.git",
      false,
    ],
    {
      protocols: ["ssh"],
      protocol: "ssh",
      port: "",
      resource: "[::1]",
      host: "[::1]",
      user: "",
      password: "",
      pathname: "/owner/repo.git",
      hash: "",
      search: "",
      query: {},
      parse_failed: false,
    },
  ],
];

tester.describe("check urls", test => {
    INPUTS.forEach(function (c) {
        let url = Array.isArray(c[0]) ? c[0][0] : c[0]
        test.should("support " + url, () => {
            const res = parseUrl(url, c[0][1] !== false);

            if (c[0][1] !== false) {
                url = normalizeUrl(url, {
                    stripHash: false
                })
            }

            c[1].href = c[1].href || url
            c[1].password = c[1].password || ""
            test.expect(res).toEqual(c[1]);
        });
    });

    test.should("not treat custom schemes as user-less scp-like urls", () => {
        test.expect(parseUrl("com.example.app:/callback").protocol).toBe("com.example.app")
        test.expect(parseUrl("mailto:someone@example.com").protocol).toBe("mailto")
    })

    test.should("throw if url is empty", () => {
        test.expect(() => {
            parseUrl("")
        }).toThrow(/invalid url/i)
    })

    test.should("throw if url is too long", () => {
        parseUrl.MAX_INPUT_LENGTH = 10
        test.expect(() => {
            parseUrl("https://domain.com/")
        }).toThrow(/input exceeds maximum length/i)
    })

    test.should("throw if url is invalid", () => {
        test.expect(() => {
            parseUrl("foo")
        }).toThrow(/url parsing failed/i)
    })
});
