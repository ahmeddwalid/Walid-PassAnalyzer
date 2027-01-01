import { PageHeader } from '../layout/PageHeader';
import { Callout } from '../ui/Callout';

export default function PrivacyPage() {
  return (
    <div className="page page--privacy">
      <PageHeader
        icon="shield"
        title="Privacy"
        description="What runs on your device, what can leave it, and what a browser cannot promise. This describes how the code actually behaves."
      />

      <div className="article-layout article-layout--aside-right">
        <article className="prose">
          <section className="prose-section">
            <h2>Default analysis is local</h2>
            <p>
              The candidate you enter is processed by JavaScript running in this tab. The strength
              model, pattern matching, entropy calculation, comparison logic, dictionary matching,
              and report generation all execute on your device. The default analyzer does not make a
              network request.
            </p>
            <p>
              The page does not include third-party scripts, analytics, tracking pixels, remote
              fonts, or a CDN at runtime. React, zxcvbn, jsPDF, the fonts, and the wordlists are
              served from the same GitHub Pages origin as the application.
            </p>
            <div className="prose-columns">
              <div>
                <h3>Never collected</h3>
                <ul>
                  <li>Passwords or password fragments</li>
                  <li>Analysis results or scores</li>
                  <li>Account identifiers or email addresses</li>
                  <li>Usage events, page views, or session recordings</li>
                  <li>Device fingerprints</li>
                </ul>
              </div>
              <div>
                <h3>Created on your device</h3>
                <ul>
                  <li>Strength assessments and pattern maps</li>
                  <li>Comparison rankings</li>
                  <li>Password and passphrase candidates</li>
                  <li>PDF and text reports</li>
                  <li>Custom dictionary matches</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="prose-section">
            <h2>When a request can leave the browser</h2>
            <p>
              There are two categories: an explicit action inside the app, and ordinary hosting
              metadata.
            </p>
            <div
              className="table-scroll"
              role="region"
              aria-label="Network request comparison"
              tabIndex={0}
            >
              <table className="table">
                <caption className="visually-hidden">
                  Network requests made by the application
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Action</th>
                    <th scope="col">Destination</th>
                    <th scope="col">Data</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Default analysis</th>
                    <td>None</td>
                    <td>Nothing leaves the tab.</td>
                  </tr>
                  <tr>
                    <th scope="row">Check known breaches</th>
                    <td>
                      <code>api.pwnedpasswords.com</code>
                    </td>
                    <td>
                      First five SHA-1 hex characters, <code>Add-Padding: true</code>, plus ordinary
                      HTTP metadata such as IP address and user agent.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Clicking a reference or GitHub link</th>
                    <td>The linked site</td>
                    <td>
                      The destination receives a normal request when you choose to follow the link.
                      The app does not preconnect or prefetch it.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Loading the static app</th>
                    <td>GitHub Pages</td>
                    <td>
                      GitHub receives the request metadata inherent in serving any static site. This
                      is hosting infrastructure, not application telemetry.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <Callout tone="warning" icon="alert" title="k-anonymity is not invisibility">
              The Pwned Passwords range protocol reduces disclosure: the complete hash and plaintext
              never leave the browser. It does not hide the five-character prefix, your IP address,
              or request timing from the service or your network. If that trade-off is unacceptable,
              keep the check off; local analysis continues to work.
            </Callout>
          </section>

          <section className="prose-section">
            <h2>Clipboard behavior</h2>
            <p>
              Clipboard writes occur only when you press a copy control. The browser's Clipboard
              API, or a temporary textarea fallback, receives the value. This application does not
              write an empty value afterward and does not claim to erase your clipboard.
            </p>
            <p>
              Clipboard history, synchronization, and retention are controlled by the browser and
              operating system. A copied password may remain in a clipboard manager, a remote
              session, or another application. Clear it yourself if that matters to you.
            </p>
          </section>

          <section className="prose-section">
            <h2>Imported dictionaries</h2>
            <p>
              Dictionary files are read with the browser's File API and parsed in this tab. The
              contents are not uploaded. Imported dictionaries are held in memory for the current
              tab and are deliberately not written to local storage, sessionStorage, IndexedDB, or a
              service worker cache. Reloading the page clears them.
            </p>
            <p>
              Organization-specific terms can be sensitive. The trade-off is explicit: session-only
              storage avoids persistent copies but requires re-importing after a refresh. Matching
              caches are also in memory and disappear with the tab.
            </p>
          </section>

          <section className="prose-section">
            <h2>Reports and filenames</h2>
            <p>
              The PDF and text report builders do not accept the candidate as an argument. They
              receive only the sanitized assessment, attack estimates, pattern descriptions,
              recommendations, and breach status. The report body and metadata contain no password,
              no candidate fragment, and no imported dictionary word. Filenames are generic and
              date-based.
            </p>
            <p>
              A downloaded report is a local file after creation. Anyone with access to your
              downloads folder can read its assessment details, even though the password is absent.
            </p>
          </section>

          <section className="prose-section">
            <h2>What the browser cannot guarantee</h2>
            <p>
              JavaScript cannot reliably erase every copy of a secret from memory. React state,
              browser internals, form history, extensions, operating-system input methods, and crash
              dumps are outside this application's control. Clearing a field removes the value from
              this component's state, but it is not a cryptographic memory wipe.
            </p>
            <p>
              A browser extension or another process with page access can observe input. A
              compromised device can observe it before JavaScript receives it. Use a trusted device
              and a browser profile you control. For a high-value account, test an invented
              candidate before using it, or use a password manager on the account itself.
            </p>
            <Callout tone="neutral" icon="info" title="What local means here">
              The application does not transmit the candidate. It does not follow that the candidate
              is confined to the tab in a way the browser can prove. The honest boundary is the
              implementation plus how far you trust your device.
            </Callout>
          </section>

          <section className="prose-section">
            <h2>Preferences and hosting</h2>
            <p>
              Two benign preferences may be stored in <code>localStorage</code>:{' '}
              <code>pa.theme</code> (light or dark) and <code>pa.autoClear</code> (whether the
              five-minute inactivity clear is enabled). No candidate, score, dictionary, or report
              data is stored there. If storage is blocked, the app continues to work with defaults.
            </p>
            <p>
              The production build is a static site served by GitHub Pages. A
              Content-Security-Policy meta tag restricts scripts and styles to the site's own origin
              and restricts network connections to the optional Pwned Passwords endpoint. GitHub
              Pages cannot set arbitrary HTTP response headers, so protections that require headers,
              such as <code>frame-ancestors</code> or a strict transport policy controlled by the
              application, are not available. The source repository and build workflow are public
              for inspection.
            </p>
            <p>
              No security certification or external audit is claimed. The implementation is open
              source under Apache-2.0; review it, run it locally, or report a problem through the
              repository.
            </p>
          </section>
        </article>

        <aside className="summary-box" aria-labelledby="privacy-summary-title">
          <h2 id="privacy-summary-title" className="summary-box__title">
            The short version
          </h2>
          <ul className="plain-list">
            <li>Analysis runs on your device and makes no network request.</li>
            <li>The breach check only runs when you ask, and sends a 5-character hash prefix.</li>
            <li>Custom word lists stay in the tab and are never uploaded.</li>
            <li>Reports never contain the password.</li>
            <li>No accounts, analytics or tracking.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
