import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';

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

  private map: L.Map | undefined;
  private marker: L.Marker | undefined;

  private defaultCoords: [number, number] = [0, 0]; // Default to 0,0

  ngOnInit(): void {
    if (this.initialLat === 0 && this.initialLon === 0) {
      // Try to get user's current location if no initial coords are provided
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.defaultCoords = [position.coords.latitude, position.coords.longitude];
          if (this.map) { // Only update view if map exists
             this.addMarker(this.defaultCoords[0], this.defaultCoords[1]);
             this.locationSelected.emit({ lat: this.defaultCoords[0], lon: this.defaultCoords[1] });
          }
        },
        (error) => {
          console.warn('Geolocation failed, using default coordinates:', error);
        }
      );
    } else {
      this.defaultCoords = [this.initialLat, this.initialLon];
    }
  }

  ngAfterViewInit(): void {
     this.initializeMap();
  }

  private initializeMap(): void {
    if (this.map) {
      this.map.remove();
    }

    this.map = L.map('map', {
      center: this.defaultCoords,
      zoom: 13,
      zoomControl: false // Will add custom zoom control later if needed
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    if (this.initialLat !== 0 || this.initialLon !== 0) {
      this.addMarker(this.initialLat, this.initialLon);
      this.locationSelected.emit({ lat: this.initialLat, lon: this.initialLon });
    } else if (this.defaultCoords[0] !== 0 || this.defaultCoords[1] !== 0) {
      // Add marker at defaultCoords if geolocation was successful
      this.addMarker(this.defaultCoords[0], this.defaultCoords[1]);
      this.locationSelected.emit({ lat: this.defaultCoords[0], lon: this.defaultCoords[1] });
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
