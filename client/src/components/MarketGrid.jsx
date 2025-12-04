import React, { useEffect, useState, useRef, useCallback } from 'react'
import { AgGridReact } from 'ag-grid-react'
import { HubConnectionBuilder } from '@microsoft/signalr'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'
import './MarketGrid.css'

const MarketGrid = () => {
  const [rowData, setRowData] = useState([])
  const [connectionStatus, setConnectionStatus] = useState('Disconnected')
  const gridRef = useRef(null)
  const connectionRef = useRef(null)
  const dataMapRef = useRef(new Map())

  const columnDefs = [
    { field: 'name', headerName: 'Name', width: 150, sortable: true, filter: true },
    {
      field: 'description',
      headerName: 'Description (Type)',
      width: 150,
      sortable: true,
      filter: true,
      filterParams: {
        filterOptions: ['contains', 'equals', 'startsWith', 'endsWith']
      }
    },
    {
      field: 'updated',
      headerName: 'Updated',
      width: 180,
      sortable: true,
      valueFormatter: (params) => {
        if (!params.value) return ''
        const date = new Date(params.value)
        return date.toLocaleTimeString('en-US', {
          hour12: true,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          fractionalSecondDigits: 3
        })
      }
    },
    { field: 'bestOfferPrice', headerName: 'Best Price (Buy)', width: 140, sortable: true, filter: 'agNumberColumnFilter' },
    { field: 'bestOfferQuantity', headerName: 'Quantity', width: 120, sortable: true, filter: 'agNumberColumnFilter' },
    { field: 'bestBidPrice', headerName: 'Best Price (Sell)', width: 140, sortable: true, filter: 'agNumberColumnFilter' },
    { field: 'bestBidQuantity', headerName: 'Quantity', width: 120, sortable: true, filter: 'agNumberColumnFilter' }
  ]

  const loadInitialData = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5170/api/market/items')
      if (!response.ok) throw new Error('Failed to load initial data')
      const data = await response.json()

      const newMap = new Map()
      data.forEach(item => {
        newMap.set(item.id, item)
      })
      dataMapRef.current = newMap

      setRowData(data)
      setConnectionStatus('Data Loaded')
    } catch (error) {
      console.error('Error loading initial data:', error)
      setConnectionStatus('Error loading data')
    }
  }, [])

  const updateGridData = useCallback((updatedItems, deletedIds) => {
    if (!gridRef.current || !gridRef.current.api) {
      setRowData(prevData => {
        const newData = [...prevData]
        const dataMap = dataMapRef.current

        updatedItems.forEach(updatedItem => {
          const index = newData.findIndex(item => item.id === updatedItem.id)
          if (index >= 0) {
            newData[index] = updatedItem
          } else {
            newData.push(updatedItem)
          }
          dataMap.set(updatedItem.id, updatedItem)
        })

        deletedIds.forEach(deletedId => {
          const index = newData.findIndex(item => item.id === deletedId)
          if (index >= 0) {
            newData.splice(index, 1)
            dataMap.delete(deletedId)
          }
        })

        return newData
      })
      return
    }

    const api = gridRef.current.api
    const itemsToUpdate = []
    const itemsToAdd = []
    const itemsToRemove = []

    updatedItems.forEach(item => {
      const existingItem = dataMapRef.current.get(item.id)
      if (existingItem) {
        itemsToUpdate.push(item)
      } else {
        itemsToAdd.push(item)
      }
      dataMapRef.current.set(item.id, item)
    })

    deletedIds.forEach(deletedId => {
      const item = dataMapRef.current.get(deletedId)
      if (item) {
        itemsToRemove.push(item)
        dataMapRef.current.delete(deletedId)
      }
    })

    if (itemsToUpdate.length > 0 || itemsToAdd.length > 0 || itemsToRemove.length > 0) {
      const transaction = {}

      if (itemsToUpdate.length > 0) {
        transaction.update = itemsToUpdate
      }

      if (itemsToAdd.length > 0) {
        transaction.add = itemsToAdd
      }

      if (itemsToRemove.length > 0) {
        transaction.remove = itemsToRemove
      }

      try {
        api.applyTransaction(transaction)
      } catch (error) {
        console.warn('AG Grid transaction error:', error)

        setRowData(prevData => {
          const newData = [...prevData]

          itemsToUpdate.forEach(item => {
            const index = newData.findIndex(d => d.id === item.id)
            if (index >= 0) {
              newData[index] = item
            }
          })

          itemsToAdd.forEach(item => {
            if (!newData.find(d => d.id === item.id)) {
              newData.push(item)
            }
          })

          itemsToRemove.forEach(item => {
            const index = newData.findIndex(d => d.id === item.id)
            if (index >= 0) {
              newData.splice(index, 1)
            }
          })

          return newData
        })
      }
    }
  }, [])

  useEffect(() => {
    const connectSignalR = async () => {
      try {
        const connection = new HubConnectionBuilder()
          .withUrl('http://localhost:5170/marketHub')
          .withAutomaticReconnect()
          .build()

        connection.on('MarketDataUpdated', (data) => {
          updateGridData(data.updated || [], data.deleted || [])
        })

        connection.onreconnecting(() => {
          setConnectionStatus('Reconnecting...')
        })

        connection.onreconnected(() => {
          setConnectionStatus('Connected')
        })

        connection.onclose(() => {
          setConnectionStatus('Disconnected')
        })

        await connection.start()
        setConnectionStatus('Connected')
        connectionRef.current = connection
      } catch (error) {
        console.error('SignalR connection error:', error)
        setConnectionStatus('Connection Error')
      }
    }

    // loadInitialData()
    connectSignalR()

    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop()
      }
    }
  }, [loadInitialData, updateGridData])

  const defaultColDef = {
    resizable: true,
    sortable: true,
    filter: true
  }

  return (
    <div className="market-grid-container">
      <div className="status-bar">
        <span className="status-label">Status:</span>
        <span className={`status-value ${connectionStatus.toLowerCase().replace(/\s+/g, '-')}`}>
          {connectionStatus}
        </span>
      </div>
      <div className="ag-theme-alpine" style={{ height: 'calc(100vh - 200px)', width: '100%' }}>
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          animateRows={true}
          rowSelection="single"
          pagination={true}
          paginationPageSize={25}
          suppressRowClickSelection={false}
          getRowId={(params) => params.data.id}
          enableCellChangeFlash={true}
          onGridReady={(params) => {
            params.api.sizeColumnsToFit()
          }}
        />
      </div>
    </div>
  )
}

export default MarketGrid
