import { CalendarBanner } from "@/app/components/ui";

export default function TermsOfUse() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CalendarBanner />
        
        <div className="mt-8 bg-white p-6 sm:p-8 rounded-xl shadow-sm">
          <h1 className="text-3xl font-bold mb-6">Terms of Use</h1>
          
          <div className="space-y-6 text-gray-600">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Agreement to Terms</h2>
              <p>By accessing our website, you agree to be bound by these Terms of Use and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Use License</h2>
              <p>Permission is granted to temporarily access the materials on The Stadium Insiders&apos;s website for personal, non-commercial viewing only. This is the grant of a license, not a transfer of title.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Disclaimer</h2>
              <p>The materials on The Stadium Insiders&apos;s website are provided on an &apos;as is&apos; basis. The Stadium Insiders makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Limitations</h2>
              <p>In no event shall The Stadium Insiders or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on The Stadium Insiders&apos;s website.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Accuracy of Materials</h2>
              <p>The materials appearing on The Stadium Insiders&apos;s website could include technical, typographical, or photographic errors. The Stadium Insiders does not warrant that any of the materials on its website are accurate, complete, or current.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Links</h2>
              <p>The Stadium Insiders has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by The Stadium Insiders of the site.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Modifications</h2>
              <p>The Stadium Insiders may revise these terms of service for its website at any time without notice. By using this website you are agreeing to be bound by the then current version of these terms of service.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Contact</h2>
              <p>If you have any questions about these Terms of Use, please contact us at <a href="mailto:hello@thestadiuminsiders.com" className="text-primary hover:underline">hello@thestadiuminsiders.com</a></p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
} 