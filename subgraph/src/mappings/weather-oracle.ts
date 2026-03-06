import { BigInt, Bytes } from "@graphprotocol/graph-ts"
import {
    WeatherRequested as WeatherRequestedEvent,
    WeatherReported as WeatherReportedEvent,
} from "../../generated/WeatherOracle/WeatherOracle"
import { WeatherReport } from "../../generated/schema"

export function handleWeatherRequested(event: WeatherRequestedEvent): void {
    let entity = WeatherReport.load(event.params.requestId)

    if (!entity) {
        entity = new WeatherReport(event.params.requestId)
    }

    // Initialize with default or request values
    entity.city = event.params.city
    entity.requester = event.params.requester
    entity.temperature = 0 // Will be filled on report
    entity.description = "Pending..."
    entity.timestamp = event.block.timestamp

    entity.save()
}

export function handleWeatherReported(event: WeatherReportedEvent): void {
    let entity = WeatherReport.load(event.params.requestId)

    if (!entity) {
        // Ideally should have been created on request, but creating here if missing.
        entity = new WeatherReport(event.params.requestId)
        entity.requester = Bytes.empty()
    }

    entity.city = event.params.city
    entity.temperature = event.params.temperature.toI32()
    entity.description = event.params.description
    entity.timestamp = event.params.timestamp

    entity.save()
}
