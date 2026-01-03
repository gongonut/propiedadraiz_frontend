import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';

// Fix for default marker icon in Angular/Webpack
const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const shadowUrl = 'assets/marker-shadow.png';
const iconDefault = L.icon({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-map-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './map-selector.component.html',
  styleUrl: './map-selector.component.css'
})
export class MapSelectorComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() initialLat: number = 0;
  @Input() initialLon: number = 0;
  @Output() locationSelected = new EventEmitter<{ lat: number; lon: number }>();
  
  @ViewChild('mapContainer') mapContainer!: ElementRef;

  isExpanded: boolean = false;

  private map: L.Map | undefined;
  private marker: L.Marker | undefined;

  // Constants for map views
  private readonly WORLD_VIEW_COORDS: [number, number] = [20, 0];
  private readonly WORLD_ZOOM_LEVEL = 2;
  private readonly STREET_ZOOM_LEVEL = 13;

  private defaultCoords: [number, number] = this.WORLD_VIEW_COORDS;
  private currentZoom: number = this.WORLD_ZOOM_LEVEL;

  toggleMapSize() {
    this.isExpanded = !this.isExpanded;
    setTimeout(() => {
      this.map?.invalidateSize();
    }, 300); // Allow time for CSS transition
  }

  ngOnInit(): void {
    const lat = Number(this.initialLat);
    const lon = Number(this.initialLon);
    // Check if coordinates are effectively 0 or invalid (NaN) - treating (0,0) as "not set"
    const hasValidLocation = !isNaN(lat) && !isNaN(lon) && (lat !== 0 || lon !== 0);

    if (!hasValidLocation) {
      // Start with World View
      this.defaultCoords = this.WORLD_VIEW_COORDS;
      this.currentZoom = this.WORLD_ZOOM_LEVEL;

      // Try to get user's current location to zoom in automatically
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords: [number, number] = [position.coords.latitude, position.coords.longitude];
          if (this.map) {
             this.map.flyTo(userCoords, this.STREET_ZOOM_LEVEL, { duration: 1.5 });
             // We do NOT automatically select the location or add a marker, 
             // just show the user where they are. They must click to select.
          }
        },
        (error) => {
          console.warn('Geolocation failed or denied. Staying in world view:', error);
        }
      );
    } else {
      // Edit mode or provided coordinates: Zoom in
      this.defaultCoords = [lat, lon];
      this.currentZoom = this.STREET_ZOOM_LEVEL;
    }
  }

  ngAfterViewInit(): void {
     this.initializeMap();
  }

  private initializeMap(): void {
    if (this.map) {
      this.map.remove();
    }

    if (!this.mapContainer) return;

    this.map = L.map(this.mapContainer.nativeElement, {
      center: this.defaultCoords,
      zoom: this.currentZoom,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Invalidate size to prevent tile rendering issues
    setTimeout(() => {
        this.map?.invalidateSize();
    }, 100);

    const lat = Number(this.initialLat);
    const lon = Number(this.initialLon);
    const hasValidLocation = !isNaN(lat) && !isNaN(lon) && (lat !== 0 || lon !== 0);

    if (hasValidLocation) {
      this.addMarker(lat, lon);
    }

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.addMarker(e.latlng.lat, e.latlng.lng);
      this.locationSelected.emit({ lat: e.latlng.lat, lon: e.latlng.lng });
    });
  }

  private addMarker(lat: number, lon: number): void {
    if (this.marker) {
      this.marker.remove();
    }
    this.marker = L.marker([lat, lon]).addTo(this.map!);
    this.map?.setView([lat, lon], this.map.getZoom());
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}
