import Foundation
import Vision

var results: [String] = []
for path in CommandLine.arguments.dropFirst() {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["tr-TR", "en-US"]
    let handler = VNImageRequestHandler(url: URL(fileURLWithPath: path))
    do {
        try handler.perform([request])
        let lines = request.results?.compactMap { $0.topCandidates(1).first?.string } ?? []
        results.append(lines.joined(separator: "\n"))
    } catch {
        results.append("")
    }
}
FileHandle.standardOutput.write(try JSONEncoder().encode(results))
