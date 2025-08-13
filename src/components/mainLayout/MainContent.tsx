export default function MainContent() {

    return (
        <div className="flex-1 w-full p-10 overflow-y-auto bg-default-100 rounded-tl-[10px]">
            <div className="bg-white rounded-lg shadow-sm p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Main Content</h1>
                <p className="text-gray-600 mb-4">
                    This is the main content area. The sidebar will automatically collapse when the window width is less than 768px.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i: number) => (
                        <div key={i} className="bg-gray-50 p-4 rounded-md">
                            <h3 className="font-semibold mb-2">Card {i}</h3>
                            <p className="text-gray-600 text-sm">Sample content for card {i}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 p-4 bg-blue-50 rounded-md">
                    <h3 className="font-semibold text-blue-900 mb-2">TypeScript Sidebar Features:</h3>
                    <ul className="text-blue-800 text-sm space-y-1">
                        <li>• Fully typed with TypeScript interfaces</li>
                        <li>• Type-safe props and state management</li>
                        <li>• Auto-collapses on screens smaller than 768px</li>
                        <li>• Manual toggle button to control collapse</li>
                        <li>• Hover tooltips show button content when collapsed</li>
                        <li>• Submenus appear as popovers when collapsed</li>
                        <li>• Accessibility attributes included</li>
                    </ul>
                </div>
            </div>
        </div>
    )
}